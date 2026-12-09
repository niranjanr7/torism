const { Router } = require('express');
const { db, documentData, serialize } = require('../db');
const { authenticate, allowRoles } = require('../middleware/auth');

const router = Router();
router.use(authenticate, allowRoles('admin'));

router.get('/dashboard', async (req, res, next) => {
  try {
    const [bookings, payments, users, packages, destinations, guides] = await Promise.all([
      all('bookings'), all('payments'), all('users'), all('packages'), all('destinations'), all('guides')
    ]);
    const packageMap = new Map(packages.map((record) => [record.id, record]));
    const destinationMap = new Map(destinations.map((record) => [record.id, record]));
    const guideMap = new Map(guides.map((record) => [record.id, record]));
    const userMap = new Map(users.map((record) => [record.id, record]));
    const paymentRevenue = payments
      .filter((payment) => payment.status === 'success')
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const stats = {
      total_bookings: bookings.length,
      active_tours: bookings.filter((booking) => ['confirmed', 'ongoing'].includes(booking.status)).length,
      total_revenue: paymentRevenue,
      registered_customers: users.filter((user) => user.role === 'customer' && user.status === 'active').length,
      pending_payments: payments.filter((payment) => payment.status === 'pending').length
    };
    const recentBookings = bookings.sort(descending('created_at')).slice(0, 10).map((booking) => ({
      id: booking.id,
      customer: userMap.get(booking.user_id)?.name || '',
      package: packageMap.get(booking.package_id)?.title || '',
      travel_date: booking.travel_date,
      amount: booking.total,
      status: booking.status
    }));
    const monthCounts = new Map();
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
    for (const booking of bookings) {
      const date = new Date(booking.created_at || 0);
      if (date >= twelveMonthsAgo) {
        const month = date.toISOString().slice(0, 7);
        monthCounts.set(month, (monthCounts.get(month) || 0) + 1);
      }
    }
    const monthlyBookings = [...monthCounts].sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, bookings: count }));
    const destinationCounts = new Map();
    for (const booking of bookings) {
      const pack = packageMap.get(booking.package_id);
      if (pack) destinationCounts.set(pack.destination_id, (destinationCounts.get(pack.destination_id) || 0) + 1);
    }
    const popularDestinations = [...destinationCounts]
      .map(([id, count]) => ({ id, name: destinationMap.get(id)?.name || '', bookings: count }))
      .sort((a, b) => b.bookings - a.bookings).slice(0, 10);
    const categoryRevenue = new Map();
    for (const payment of payments.filter((item) => item.status === 'success')) {
      const booking = bookings.find((item) => item.id === payment.booking_id);
      const category = packageMap.get(booking?.package_id)?.category || 'uncategorized';
      categoryRevenue.set(category, (categoryRevenue.get(category) || 0) + Number(payment.amount || 0));
    }
    const revenueByCategory = [...categoryRevenue]
      .map(([category, revenue]) => ({ category, revenue }))
      .sort((a, b) => b.revenue - a.revenue);
    const today = new Date().toISOString().slice(0, 10);
    const upcomingTours = bookings.filter((booking) =>
      booking.status === 'confirmed' && booking.travel_date >= today
    ).sort((a, b) => String(a.travel_date).localeCompare(String(b.travel_date))).slice(0, 10).map((booking) => ({
      id: booking.id,
      travel_date: booking.travel_date,
      package: packageMap.get(booking.package_id)?.title || '',
      guide: userMap.get(guideMap.get(booking.guide_id)?.user_id)?.name || ''
    }));
    res.json({ data: { stats, recentBookings, monthlyBookings, popularDestinations, revenueByCategory, upcomingTours } });
  } catch (error) {
    next(error);
  }
});

router.get('/revenue', async (req, res, next) => {
  try {
    const period = req.query.period === 'yearly' ? 'yearly' : req.query.period === 'daily' ? 'daily' : 'monthly';
    const from = new Date(req.query.from || '2000-01-01');
    if (Number.isNaN(from.getTime())) return res.status(400).json({ error: 'Invalid from date' });
    const payments = (await all('payments')).filter((payment) =>
      payment.status === 'success' && new Date(payment.payment_date || payment.created_at || 0) >= from
    );
    const groups = new Map();
    for (const payment of payments) {
      const date = new Date(payment.payment_date || payment.created_at);
      const key = period === 'yearly' ? String(date.getFullYear())
        : period === 'daily' ? date.toISOString().slice(0, 10)
          : date.toISOString().slice(0, 7);
      const entry = groups.get(key) || { period: key, revenue: 0, transactions: 0 };
      entry.revenue += Number(payment.amount || 0);
      entry.transactions += 1;
      groups.set(key, entry);
    }
    res.json({ data: [...groups.values()].sort((a, b) => a.period.localeCompare(b.period)) });
  } catch (error) {
    next(error);
  }
});

router.get('/bookings', async (req, res, next) => {
  try {
    const from = new Date(req.query.from || '2000-01-01');
    if (Number.isNaN(from.getTime())) return res.status(400).json({ error: 'Invalid from date' });
    const [bookings, packages, destinations] = await Promise.all([
      all('bookings'), all('packages'), all('destinations')
    ]);
    const packageMap = new Map(packages.map((pack) => [pack.id, pack]));
    const destinationMap = new Map(destinations.map((destination) => [destination.id, destination]));
    const groups = new Map();
    for (const booking of bookings) {
      if (new Date(booking.created_at || 0) < from) continue;
      const pack = packageMap.get(booking.package_id);
      if (!pack) continue;
      const destination = destinationMap.get(pack.destination_id);
      const key = `${destination?.name || ''}\u0000${pack.title || ''}\u0000${pack.category || ''}`;
      const entry = groups.get(key) || {
        destination: destination?.name || '',
        package: pack.title || '',
        category: pack.category || '',
        bookings: 0,
        booking_value: 0,
        cancellations: 0
      };
      entry.bookings += 1;
      entry.booking_value += Number(booking.total || 0);
      if (booking.status === 'cancelled') entry.cancellations += 1;
      groups.set(key, entry);
    }
    res.json({ data: [...groups.values()].sort((a, b) => b.bookings - a.bookings) });
  } catch (error) {
    next(error);
  }
});

async function all(collection) {
  const snapshot = await db.collection(collection).get();
  return snapshot.docs.map((doc) => serialize(documentData(doc)));
}

function descending(field) {
  return (a, b) => String(b[field] || '').localeCompare(String(a[field] || ''));
}

module.exports = router;
