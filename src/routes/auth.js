const { Router } = require('express');
const { db, documentData, FieldValue, serialize, verifyFirebaseIdToken } = require('../db');
const { authenticate } = require('../middleware/auth');
const { HttpError } = require('../errors');

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const header = req.get('authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) throw new HttpError(401, 'Sign in with Firebase Authentication before creating a profile');
    const claims = await verifyFirebaseIdToken(token);

    const { name, phone } = req.body;
    if (typeof name !== 'string' || !name.trim() ||
        (phone !== undefined && typeof phone !== 'string') || !claims.email) {
      throw new HttpError(400, 'An email-authenticated user and name are required');
    }
    const userRef = db.collection('users').doc(claims.uid);
    const user = {
      uid: claims.uid,
      name: name.trim(),
      email: claims.email || '',
      phone: phone?.trim() || '',
      role: 'customer',
      status: 'active',
      photoURL: '',
      kyc_status: 'unverified',
      created_at: FieldValue.serverTimestamp(),
      updated_at: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    };
    await userRef.create(user);
    res.status(201).json({ user: serialize(documentData(await userRef.get())) });
  } catch (error) {
    next(error);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const snapshot = await db.collection('users').doc(req.user.id).get();
    res.json({ user: documentData(snapshot) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
