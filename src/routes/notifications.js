const { Router } = require('express');
const { db, documentData, serialize, FieldValue } = require('../db');
const { authenticate } = require('../middleware/auth');
const { HttpError } = require('../errors');

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    let query = db.collection('notifications');
    if (req.user.role !== 'admin') query = query.where('user_id', '==', req.user.id);
    let records = (await query.get()).docs.map((snapshot) => serialize(documentData(snapshot)));
    if (req.query.unread === 'true') records = records.filter((record) => !record.read_status);
    records.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    res.json({ data: records.slice(0, 100) });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/read', async (req, res, next) => {
  try {
    const ref = db.collection('notifications').doc(req.params.id);
    const snapshot = await ref.get();
    const notification = documentData(snapshot);
    if (!notification || (req.user.role !== 'admin' && notification.user_id !== req.user.id)) {
      throw new HttpError(404, 'Notification not found');
    }
    await ref.update({
      read_status: true,
      updated_at: FieldValue.serverTimestamp()
    });
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
