const { Router } = require('express');
const { db, FieldValue, documentData, serialize } = require('../db');
const { authenticate, allowRoles } = require('../middleware/auth');
const { HttpError } = require('../errors');

const router = Router();

router.get('/moderation', authenticate, allowRoles('admin'), async (req, res, next) => {
  try {
    const snapshot = await db.collection('reviews').get();
    const rows = await Promise.all(snapshot.docs.map(async (doc) => enrichReview(serialize(documentData(doc)))));
    rows.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
});

router.get('/mine', authenticate, allowRoles('customer'), async (req, res, next) => {
  try {
    const snapshot = await db.collection('reviews').where('user_id', '==', req.user.id).get();
    const rows = await Promise.all(snapshot.docs.map(async (doc) => enrichReview(serialize(documentData(doc)))));
    rows.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const snapshots = await db.collection('reviews').where('status', '==', 'approved').get();
    const reviews = snapshots.docs
      .map((doc) => serialize(documentData(doc)))
      .filter((review) => !req.query.package_id || review.package_id === String(req.query.package_id));
    const rows = await Promise.all(reviews.map(enrichReview));
    rows.sort((a, b) => req.query.sort === 'highest'
      ? Number(b.rating) - Number(a.rating) || String(b.created_at || '').localeCompare(String(a.created_at || ''))
      : String(b.created_at || '').localeCompare(String(a.created_at || '')));
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, allowRoles('customer'), async (req, res, next) => {
  try {
    const { package_id: packageId, rating, comment, hotel_id: hotelId, guide_id: guideId } = req.body;
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 ||
        typeof comment !== 'string' || !comment.trim() || comment.trim().length > 4000) {
      throw new HttpError(400, 'A rating from 1 to 5 and a comment of at most 4000 characters are required');
    }
    if (![packageId, hotelId, guideId].some((id) => typeof id === 'string' && id)) {
      throw new HttpError(400, 'Review a package, hotel, or guide');
    }
    const bookings = await db.collection('bookings').where('user_id', '==', req.user.id).get();
    const completed = bookings.docs.some((doc) => {
      const booking = doc.data();
      if (booking.status !== 'completed') return false;
      if (packageId) return booking.package_id === packageId;
      if (guideId) return booking.guide_id === guideId;
      return true;
    });
    if (!completed) throw new HttpError(403, 'Reviews are available only after a completed booking');

    const reviewRef = db.collection('reviews').doc();
    const review = {
      user_id: req.user.id,
      package_id: packageId || null,
      hotel_id: hotelId || null,
      guide_id: guideId || null,
      rating,
      comment: comment.trim(),
      status: 'pending',
      created_at: FieldValue.serverTimestamp()
    };
    await reviewRef.set(review);
    res.status(201).json({
      data: { id: reviewRef.id, status: 'pending', message: 'Your review was submitted for moderation' }
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/moderate', authenticate, allowRoles('admin'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'hidden', 'rejected'].includes(status)) {
      throw new HttpError(400, 'Status must be approved, hidden, or rejected');
    }
    const ref = db.collection('reviews').doc(req.params.id);
    const snapshot = await ref.get();
    if (!snapshot.exists) throw new HttpError(404, 'Review not found');
    await ref.update({ status, updated_at: FieldValue.serverTimestamp() });
    res.json({ data: { id: req.params.id, status } });
  } catch (error) {
    next(error);
  }
});

async function enrichReview(review) {
  const [userSnapshot, packageSnapshot] = await Promise.all([
    db.collection('users').doc(review.user_id).get(),
    review.package_id ? db.collection('packages').doc(review.package_id).get() : Promise.resolve(null)
  ]);
  return {
    ...review,
    customer_name: userSnapshot.exists ? userSnapshot.get('name') || '' : '',
    package_title: packageSnapshot?.exists ? packageSnapshot.get('title') || '' : ''
  };
}

module.exports = router;
