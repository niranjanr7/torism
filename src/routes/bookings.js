const { Router } = require('express');
const { db, FieldValue, documentData, serialize } = require('../db');
const config = require('../config');
const { authenticate, allowRoles } = require('../middleware/auth');
const { HttpError } = require('../errors');
const { calculateBookingPrice } = require('../booking-pricing');

const router = Router();
router.use(authenticate);
const transitions = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['ongoing', 'cancelled'],
  ongoing: ['completed'],
  completed: [],
  cancelled: []
};

router.get('/', async (req, res, next) => {
  try {
    let query = db.collection('bookings');
    if (req.user.role === 'customer') query = query.where('user_id', '==', req.user.id);
    if (req.user.role === 'guide') {
      const guides = await db.collection('guides').where('user_id', '==', req.user.id).limit(1).get();
      if (guides.empty) return res.json({ data: [], pagination: { page: 1, limit: 20, total: 0 } });
      query = query.where('guide_id', '==', guides.docs[0].id);
    }
    const records = (await query.get()).docs.map((snapshot) => serialize(documentData(snapshot)));
    const filteredRecords = req.query.status
      ? records.filter((record) => record.status === String(req.query.status))
      : records;
    filteredRecords.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const data = await Promise.all(filteredRecords.slice((page - 1) * limit, page * limit).map(enrichBooking));
    res.json({ data, pagination: { page, limit, total: filteredRecords.length } });
  } catch (error) {
    next(error);
  }
});

router.post('/', allowRoles('customer', 'admin'), async (req, res, next) => {
  try {
    const { package_id: packageId, travel_date: travelDate, adults, children = 0, notes } = req.body;
    const adultCount = Number(adults);
    const childCount = Number(children);
    if (typeof packageId !== 'string' || !packageId || !validDate(travelDate) ||
        !Number.isInteger(adultCount) || adultCount < 1 ||
        !Number.isInteger(childCount) || childCount < 0 ||
        (notes !== undefined && typeof notes !== 'string')) {
      throw new HttpError(400, 'Package, valid travel date, at least one adult, and a valid child count are required');
    }

    const bookingRef = db.collection('bookings').doc();
    const notificationRef = db.collection('notifications').doc();
    await db.runTransaction(async (transaction) => {
      const packageRef = db.collection('packages').doc(packageId);
      const packageSnapshot = await transaction.get(packageRef);
      const pack = documentData(packageSnapshot);
      if (!pack || pack.status !== 'active') throw new HttpError(404, 'Active package not found');
      if (pack.max_group_size && adultCount + childCount > Number(pack.max_group_size)) {
        throw new HttpError(400, 'Traveller count exceeds this package group limit');
      }
      const unitPrice = pack.discount_price !== undefined && pack.discount_price !== null
        ? pack.discount_price : pack.price;
      if (!Number.isFinite(Number(unitPrice)) || Number(unitPrice) < 0) {
        throw new HttpError(409, 'Package price is invalid');
      }
      const { subtotal, taxAmount, total } = calculateBookingPrice(
        unitPrice, adultCount, childCount, config.taxRate
      );
      const booking = {
        user_id: req.user.id,
        package_id: packageId,
        travel_date: travelDate,
        adults: adultCount,
        children: childCount,
        subtotal,
        tax_amount: taxAmount,
        total,
        status: 'pending',
        guide_id: null,
        notes: typeof notes === 'string' ? notes : '',
        created_at: FieldValue.serverTimestamp(),
        updated_at: FieldValue.serverTimestamp()
      };
      transaction.create(bookingRef, booking);
      transaction.create(notificationRef, {
        user_id: req.user.id,
        title: 'Booking received',
        message: `Your booking ${bookingRef.id} is pending confirmation.`,
        type: 'booking',
        read_status: false,
        created_at: FieldValue.serverTimestamp()
      });
      return bookingRef.id;
    });
    const created = await bookingRef.get();
    res.status(201).json({ data: serialize(documentData(created)) });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const snapshot = await db.collection('bookings').doc(req.params.id).get();
    const booking = serialize(documentData(snapshot));
    if (!booking) throw new HttpError(404, 'Booking not found');
    await authorizeBooking(req.user, booking);
    res.json({ data: await enrichBooking(booking) });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', allowRoles('admin', 'guide'), async (req, res, next) => {
  try {
    const allowed = req.user.role === 'guide' ? ['status'] : ['status', 'guide_id', 'notes'];
    const changes = allowed.filter((field) => req.body[field] !== undefined);
    if (!changes.length) throw new HttpError(400, 'Provide status, guide_id, or notes');
    if (req.body.status && !['pending', 'confirmed', 'ongoing', 'completed', 'cancelled'].includes(req.body.status)) {
      throw new HttpError(400, 'Invalid booking status');
    }

    const bookingRef = db.collection('bookings').doc(req.params.id);
    const result = await db.runTransaction(async (transaction) => {
      const bookingSnapshot = await transaction.get(bookingRef);
      const booking = documentData(bookingSnapshot);
      if (!booking) throw new HttpError(404, 'Booking not found');
      const nextStatus = req.body.status || booking.status;
      if (nextStatus !== booking.status && !transitions[booking.status]?.includes(nextStatus)) {
        throw new HttpError(409, `A booking cannot transition from ${booking.status} to ${nextStatus}`);
      }

      let guideRef = null;
      let guide = null;
      let targetGuideId = booking.guide_id || null;
      if (req.user.role === 'guide') {
        guideRef = db.collection('guides').doc(booking.guide_id || '_missing');
        const guideSnapshot = await transaction.get(guideRef);
        guide = documentData(guideSnapshot);
        if (!guide || guide.user_id !== req.user.id) {
          throw new HttpError(403, 'This booking is not assigned to you');
        }
        if (req.body.status && !['ongoing', 'completed'].includes(req.body.status)) {
          throw new HttpError(403, 'Guides may only mark assigned tours ongoing or completed');
        }
      } else if (req.body.guide_id !== undefined) {
        targetGuideId = req.body.guide_id === null ? null : String(req.body.guide_id);
        if (targetGuideId && nextStatus !== 'confirmed') {
          throw new HttpError(409, 'Guides can only be assigned to confirmed bookings');
        }
        if (targetGuideId) {
          guideRef = db.collection('guides').doc(targetGuideId);
          const guideSnapshot = await transaction.get(guideRef);
          guide = documentData(guideSnapshot);
          if (!guide) throw new HttpError(404, 'Guide not found');
          if (guide.availability !== 'free' && targetGuideId !== booking.guide_id) {
            throw new HttpError(409, 'Guide is not available');
          }
        }
      }

      let previousGuideRef = null;
      if (booking.guide_id && (booking.guide_id !== targetGuideId || ['completed', 'cancelled'].includes(nextStatus))) {
        previousGuideRef = db.collection('guides').doc(booking.guide_id);
        const previousGuide = await transaction.get(previousGuideRef);
        if (!previousGuide.exists) previousGuideRef = null;
      }

      const update = {
        updated_at: FieldValue.serverTimestamp()
      };
      for (const field of changes) update[field] = field === 'guide_id' ? targetGuideId : req.body[field];
      if (req.body.status !== undefined) update.status = nextStatus;
      if (req.user.role === 'admin' && req.body.guide_id !== undefined) update.guide_id = targetGuideId;
      transaction.update(bookingRef, update);

      if (previousGuideRef) transaction.update(previousGuideRef, { availability: 'free' });
      if (req.user.role === 'admin' && guideRef && targetGuideId &&
          !['completed', 'cancelled'].includes(nextStatus)) {
        transaction.update(guideRef, { availability: 'assigned' });
      }
      if (req.user.role === 'admin' && targetGuideId && targetGuideId !== booking.guide_id) {
        const notificationRef = db.collection('notifications').doc();
        transaction.create(notificationRef, {
          user_id: guide.user_id,
          title: 'Tour assigned',
          message: `Booking ${bookingRef.id} has been assigned to you.`,
          type: 'booking',
          read_status: false,
          created_at: FieldValue.serverTimestamp()
        });
        const customerNotificationRef = db.collection('notifications').doc();
        transaction.create(customerNotificationRef, {
          user_id: booking.user_id,
          title: 'Your tour guide is assigned',
          message: `A guide has been assigned to booking ${bookingRef.id}. Open My bookings to view their details and contact them.`,
          type: 'booking',
          read_status: false,
          created_at: FieldValue.serverTimestamp()
        });
      }
      if (nextStatus !== booking.status) {
        const notificationRef = db.collection('notifications').doc();
        transaction.create(notificationRef, {
          user_id: booking.user_id,
          title: 'Booking updated',
          message: `Booking ${bookingRef.id} status changed to ${nextStatus}.`,
          type: 'booking',
          read_status: false,
          created_at: FieldValue.serverTimestamp()
        });
      }
      return { ...booking, ...update, id: bookingRef.id };
    });
    res.json({ data: serialize(result) });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/cancel', allowRoles('admin', 'customer'), async (req, res, next) => {
  try {
    const bookingRef = db.collection('bookings').doc(req.params.id);
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(bookingRef);
      const booking = documentData(snapshot);
      if (!booking) throw new HttpError(404, 'Booking not found');
      if (req.user.role === 'customer' && booking.user_id !== req.user.id) {
        throw new HttpError(403, 'You can only cancel your own bookings');
      }
      if (!['pending', 'confirmed'].includes(booking.status)) {
        throw new HttpError(409, 'Only pending or confirmed bookings can be cancelled');
      }
      const guideRef = booking.guide_id ? db.collection('guides').doc(booking.guide_id) : null;
      if (guideRef) {
        const guideSnapshot = await transaction.get(guideRef);
        if (guideSnapshot.exists) transaction.update(guideRef, { availability: 'free' });
      }
      transaction.update(bookingRef, {
        status: 'cancelled',
        updated_at: FieldValue.serverTimestamp()
      });
      const notificationRef = db.collection('notifications').doc();
      transaction.create(notificationRef, {
        user_id: booking.user_id,
        title: 'Booking cancelled',
        message: `Booking ${bookingRef.id} has been cancelled. Any eligible refund must be processed by an administrator.`,
        type: 'booking',
        read_status: false,
        created_at: FieldValue.serverTimestamp()
      });
    });
    res.json({ data: { id: req.params.id, status: 'cancelled' } });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/payments', allowRoles('customer'), async (req, res, next) => {
  try {
    const { method } = req.body;
    if (!['card', 'upi', 'net_banking', 'wallet', 'cash', 'office'].includes(method)) {
      throw new HttpError(400, 'Choose a supported payment method');
    }
    const bookingRef = db.collection('bookings').doc(req.params.id);
    const bookingSnapshot = await bookingRef.get();
    const booking = documentData(bookingSnapshot);
    if (!booking || booking.user_id !== req.user.id) throw new HttpError(404, 'Booking not found');
    if (booking.status === 'cancelled') throw new HttpError(409, 'Cancelled bookings cannot be paid');
    const paymentRef = db.collection('payments').doc();
    const payment = {
      booking_id: req.params.id,
      user_id: req.user.id,
      amount: booking.total,
      method,
      status: 'pending',
      created_at: FieldValue.serverTimestamp()
    };
    await paymentRef.set(payment);
    res.status(201).json({
      data: serialize(documentData(await paymentRef.get())),
      message: 'Payment intent created. Payment remains pending until payment gateway confirmation.'
    });
  } catch (error) {
    next(error);
  }
});

async function authorizeBooking(user, booking) {
  if (user.role === 'customer' && booking.user_id !== user.id) {
    throw new HttpError(403, 'You can only view your own bookings');
  }
  if (user.role === 'guide') {
    const guides = await db.collection('guides').where('user_id', '==', user.id).limit(1).get();
    if (guides.empty || guides.docs[0].id !== booking.guide_id) {
      throw new HttpError(403, 'This booking is not assigned to you');
    }
  }
}

async function enrichBooking(booking) {
  const [userSnapshot, packageSnapshot, guideSnapshot] = await Promise.all([
    db.collection('users').doc(booking.user_id).get(),
    db.collection('packages').doc(booking.package_id).get(),
    booking.guide_id ? db.collection('guides').doc(booking.guide_id).get() : Promise.resolve(null)
  ]);
  const user = documentData(userSnapshot);
  const packageData = documentData(packageSnapshot);
  const guideData = guideSnapshot ? documentData(guideSnapshot) : null;
  const guideUserSnapshot = guideData?.user_id
    ? await db.collection('users').doc(guideData.user_id).get()
    : null;
  const guideUser = guideUserSnapshot ? documentData(guideUserSnapshot) : null;
  const guide = guideData ? {
    id: guideData.id,
    name: guideUser?.name || 'Tour guide',
    email: guideUser?.email || '',
    phone: guideUser?.phone || '',
    photoURL: guideUser?.photoURL || guideUser?.avatar || '',
    expertise: guideData.expertise || '',
    languages: Array.isArray(guideData.languages) ? guideData.languages : [],
    experience_years: guideData.experience_years || 0
  } : null;
  return {
    ...booking,
    customer_name: user?.name || '',
    customer_phone: user?.phone || '',
    package_title: packageData?.title || '',
    guide
  };
}

function validDate(value) {
  return typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
    new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
}

module.exports = router;
