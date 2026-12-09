const { Router } = require('express');
const { createHash } = require('node:crypto');
const { auth, db, documentData, serialize, FieldValue } = require('../db');
const { authenticate } = require('../middleware/auth');
const { HttpError } = require('../errors');

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const snapshot = await db.collection('users').doc(req.user.id).get();
    res.json({ data: serialize(documentData(snapshot)) });
  } catch (error) {
    next(error);
  }
});

router.patch('/', async (req, res, next) => {
  try {
    const fields = ['name', 'phone', 'city', 'date_of_birth', 'gender', 'address', 'avatar', 'photoURL'];
    const changes = Object.fromEntries(fields
      .filter((field) => req.body[field] !== undefined)
      .map((field) => [field, req.body[field]]));
    if (changes.avatar && !changes.photoURL) changes.photoURL = changes.avatar;
    if (!Object.keys(changes).length) throw new HttpError(400, 'Provide at least one editable profile field');
    if (changes.name !== undefined && (typeof changes.name !== 'string' || !changes.name.trim())) {
      throw new HttpError(400, 'Name cannot be empty');
    }
    if (changes.phone !== undefined && typeof changes.phone !== 'string') {
      throw new HttpError(400, 'Phone must be a string');
    }
    if (changes.name) changes.name = changes.name.trim();
    if (changes.phone) changes.phone = changes.phone.trim();

    const userRef = db.collection('users').doc(req.user.id);
    await userRef.update({
      ...changes,
      updated_at: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
    const authChanges = {};
    if (changes.name) authChanges.displayName = changes.name;
    if (Object.keys(authChanges).length) await auth.updateUser(req.user.id, authChanges);

    res.json({ data: serialize(documentData(await userRef.get())) });
  } catch (error) {
    next(error);
  }
});

router.get('/wishlist', async (req, res, next) => {
  try {
    requireCustomer(req.user);
    const snapshots = await db.collection('wishlist').where('user_id', '==', req.user.id).get();
    const records = snapshots.docs.map((snapshot) => documentData(snapshot));
    const packages = await Promise.all(records.map(async (record) => {
      const pack = await db.collection('packages').doc(record.package_id).get();
      return pack.exists ? serialize(documentData(pack)) : null;
    }));
    res.json({ data: packages.filter(Boolean) });
  } catch (error) {
    next(error);
  }
});

router.post('/wishlist', async (req, res, next) => {
  try {
    requireCustomer(req.user);
    const packageId = req.body.package_id;
    if (typeof packageId !== 'string' || !packageId) throw new HttpError(400, 'package_id is required');
    const packageSnapshot = await db.collection('packages').doc(packageId).get();
    if (!packageSnapshot.exists || packageSnapshot.get('status') !== 'active') {
      throw new HttpError(404, 'Active package not found');
    }
    const id = createHash('sha256').update(`${req.user.id}:${packageId}`).digest('hex');
    await db.collection('wishlist').doc(id).set({
      user_id: req.user.id,
      package_id: packageId,
      created_at: FieldValue.serverTimestamp()
    });
    res.status(201).json({ message: 'Package saved to wishlist' });
  } catch (error) {
    next(error);
  }
});

router.delete('/wishlist/:packageId', async (req, res, next) => {
  try {
    requireCustomer(req.user);
    const id = createHash('sha256').update(`${req.user.id}:${req.params.packageId}`).digest('hex');
    await db.collection('wishlist').doc(id).delete();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

function requireCustomer(user) {
  if (user.role !== 'customer') throw new HttpError(403, 'Wishlist is available to customers');
}

module.exports = router;
