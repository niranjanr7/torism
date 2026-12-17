const { Router } = require('express');
const { auth, db, documentData, serialize, FieldValue } = require('../db');
const { authenticate, allowRoles } = require('../middleware/auth');
const { HttpError } = require('../errors');

const adminOnly = ['admin'];
const staff = ['admin', 'guide'];
const resources = {
  destinations: {
    collection: 'destinations',
    fields: ['name', 'city', 'country', 'category', 'season', 'ideal_duration', 'description', 'image', 'status', 'is_featured'],
    public: true,
    search: ['name', 'city', 'country'],
    filters: ['category', 'country', 'season', 'status']
  },
  packages: {
    collection: 'packages',
    fields: ['destination_id', 'title', 'category', 'days', 'nights', 'price', 'discount_price', 'rating_average', 'description', 'image', 'max_group_size', 'start_dates', 'inclusions', 'exclusions', 'highlights', 'gallery', 'status'],
    public: true,
    search: ['title', 'category'],
    filters: ['destination_id', 'category', 'status']
  },
  itinerary: {
    collection: 'itinerary',
    fields: ['package_id', 'day_no', 'title', 'description'],
    search: ['title', 'description'],
    filters: ['package_id']
  },
  hotels: {
    collection: 'hotels',
    fields: ['name', 'city', 'star_rating', 'address', 'amenities', 'photos', 'contact', 'status'],
    public: true,
    search: ['name', 'city', 'address'],
    filters: ['city', 'star_rating', 'status']
  },
  rooms: {
    collection: 'rooms',
    fields: ['hotel_id', 'type', 'beds', 'capacity', 'price_per_night', 'total_rooms', 'available_rooms'],
    filters: ['hotel_id', 'type']
  },
  transport: {
    collection: 'transport',
    fields: ['mode', 'operator', 'from_location', 'to_location', 'departure_at', 'arrival_at', 'class_type', 'seat_capacity', 'seats_available', 'fare', 'package_id', 'booking_id', 'pickup_details', 'drop_details'],
    filters: ['mode', 'package_id', 'booking_id']
  },
  guides: {
    collection: 'guides',
    fields: ['user_id', 'languages', 'expertise', 'experience_years', 'employment_type', 'fee', 'availability'],
    filters: ['availability', 'expertise'],
    readRoles: staff
  },
  users: {
    collection: 'users',
    fields: ['name', 'email', 'phone', 'role', 'status', 'city', 'date_of_birth', 'gender', 'address', 'avatar', 'photoURL', 'kyc_status'],
    filters: ['role', 'status', 'kyc_status'],
    readRoles: adminOnly
  },
  payments: {
    collection: 'payments',
    fields: ['booking_id', 'amount', 'method', 'payment_date', 'status', 'transaction_reference'],
    filters: ['booking_id', 'status', 'method']
  },
  settings: {
    collection: 'settings',
    fields: ['setting_key', 'setting_value'],
    filters: ['setting_key']
  }
};

const router = Router();

router.post('/guides/account', authenticate, allowRoles(...adminOnly), createGuideAccount);

for (const [path, resource] of Object.entries(resources)) {
  const readRoles = resource.public ? null : (resource.readRoles || adminOnly);
  const base = `/${path}`;
  if (readRoles) router.get(base, authenticate, allowRoles(...readRoles), list(resource));
  else router.get(base, list(resource));

  if (readRoles) router.get(`${base}/:id`, authenticate, allowRoles(...readRoles), getOne(resource));
  else router.get(`${base}/:id`, getOne(resource));

  router.post(base, authenticate, allowRoles(...adminOnly), create(resource));
  router.patch(`${base}/:id`, authenticate, allowRoles(...adminOnly), update(resource));
  router.delete(`${base}/:id`, authenticate, allowRoles(...adminOnly), remove(resource));
}

function list(resource) {
  return async (req, res, next) => {
    try {
      const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
      let query = db.collection(resource.collection);
      const requestedFilters = (resource.filters || []).filter((field) =>
        req.query[field] !== undefined && !(resource.public && field === 'status')
      );
      const indexedField = resource.public ? 'status' : requestedFilters[0];
      if (indexedField) {
        const indexedValue = indexedField === 'status' && resource.public
          ? 'active' : parseFilter(indexedField, req.query[indexedField]);
        query = query.where(indexedField, '==', indexedValue);
      }

      let records = (await query.get()).docs.map((snapshot) => serialize(documentData(snapshot)));
      if (resource.public) records = records.filter((record) => record.status === 'active');
      for (const field of requestedFilters) {
        if (field === indexedField) continue;
        const filter = parseFilter(field, req.query[field]);
        records = records.filter((record) => record[field] === filter);
      }
      if (req.query.search && resource.search) {
        const search = String(req.query.search).toLocaleLowerCase();
        records = records.filter((record) => resource.search.some((field) =>
          String(record[field] || '').toLocaleLowerCase().includes(search)
        ));
      }
      records.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
      const total = records.length;
      const offset = (page - 1) * limit;
      let data = records.slice(offset, offset + limit);
      if (resource.collection === 'guides' && req.user.role === 'admin') {
        data = await Promise.all(data.map(async (guide) => {
          const userSnapshot = guide.user_id
            ? await db.collection('users').doc(guide.user_id).get()
            : null;
          const user = userSnapshot ? documentData(userSnapshot) : null;
          return {
            ...guide,
            name: user?.name || '',
            email: user?.email || '',
            phone: user?.phone || ''
          };
        }));
      }
      res.json({
        data,
        pagination: { page, limit, total }
      });
    } catch (error) {
      next(error);
    }
  };
}

function getOne(resource) {
  return async (req, res, next) => {
    try {
      const snapshot = await db.collection(resource.collection).doc(req.params.id).get();
      const record = serialize(documentData(snapshot));
      if (!record || (resource.public && record.status !== 'active')) {
        throw new HttpError(404, 'Record not found');
      }
      res.json({ data: record });
    } catch (error) {
      next(error);
    }
  };
}

function create(resource) {
  return async (req, res, next) => {
    try {
      if (resource.collection === 'users') {
        const user = await createUser(req.body);
        return res.status(201).json({ data: serialize(user) });
      }
      const data = pickFields(req.body, resource.fields);
      if (!Object.keys(data).length) throw new HttpError(400, 'At least one valid field is required');
      data.created_at = FieldValue.serverTimestamp();
      data.updated_at = FieldValue.serverTimestamp();
      const ref = await db.collection(resource.collection).add(data);
      const snapshot = await ref.get();
      res.status(201).json({ data: serialize(documentData(snapshot)) });
    } catch (error) {
      next(error);
    }
  };
}

async function createUser(body) {
  const { name, email, phone, password, role = 'customer' } = body;
  if (typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== 'string' || password.length < 8 ||
      !['admin', 'guide', 'customer'].includes(role) ||
      (phone !== undefined && typeof phone !== 'string')) {
    throw new HttpError(400, 'Provide a name, valid email, password (8+ characters), and valid role');
  }
  let createdUser;
  try {
    createdUser = await auth.createUser({
      displayName: name.trim(),
      email: email.trim().toLowerCase(),
      password
    });
    await auth.setCustomUserClaims(createdUser.uid, { role });
    const user = {
      uid: createdUser.uid,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || '',
      role,
      status: 'active',
      photoURL: '',
      kyc_status: 'unverified',
      created_at: FieldValue.serverTimestamp(),
      updated_at: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    };
    await db.collection('users').doc(createdUser.uid).set(user);
    return serialize(documentData(await db.collection('users').doc(createdUser.uid).get()));
  } catch (error) {
    if (createdUser) await auth.deleteUser(createdUser.uid);
    throw error;
  }
}

async function createGuideAccount(req, res, next) {
  const {
    name,
    email,
    password,
    phone = '',
    languages = [],
    expertise = '',
    experience_years = 0,
    employment_type = 'full_time',
    fee = 0
  } = req.body || {};
  if (typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== 'string' || password.length < 8 ||
      (phone !== undefined && typeof phone !== 'string') ||
      !Array.isArray(languages) || !languages.every((language) => typeof language === 'string') ||
      typeof expertise !== 'string' ||
      typeof experience_years !== 'number' || !Number.isFinite(experience_years) || experience_years < 0 ||
      !['full_time', 'part_time', 'contract'].includes(employment_type) ||
      typeof fee !== 'number' || !Number.isFinite(fee) || fee < 0) {
    return next(new HttpError(400, 'Provide a name, valid email, password (8+ characters), and valid guide details'));
  }

  let createdUser;
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = name.trim();
  let guideProfile;
  try {
    createdUser = await auth.createUser({
      displayName: normalizedName,
      email: normalizedEmail,
      password
    });
    await auth.setCustomUserClaims(createdUser.uid, { role: 'guide' });

    const userProfileRef = db.collection('users').doc(createdUser.uid);
    const guideRef = db.collection('guides').doc(createdUser.uid);
    const timestamp = FieldValue.serverTimestamp();
    const batch = db.batch();
    batch.set(userProfileRef, {
      uid: createdUser.uid,
      name: normalizedName,
      email: createdUser.email,
      phone: phone.trim(),
      role: 'guide',
      status: 'active',
      photoURL: '',
      kyc_status: 'unverified',
      created_at: timestamp,
      updated_at: timestamp,
      createdAt: timestamp,
      updatedAt: timestamp
    });
    batch.set(guideRef, {
      user_id: createdUser.uid,
      languages: languages.map((language) => language.trim()).filter(Boolean),
      expertise: expertise.trim(),
      experience_years,
      employment_type,
      fee,
      availability: 'free',
      created_at: timestamp,
      updated_at: timestamp
    });
    await batch.commit();

    guideProfile = {
      id: guideRef.id,
      user_id: createdUser.uid,
      name: normalizedName,
      email: createdUser.email,
      phone: phone.trim(),
      languages: languages.map((language) => language.trim()).filter(Boolean),
      expertise: expertise.trim(),
      experience_years,
      employment_type,
      fee,
      availability: 'free'
    };
  } catch (error) {
    if (createdUser) {
      try {
        await auth.deleteUser(createdUser.uid);
      } catch (cleanupError) {
        console.error('Failed to clean up incomplete guide account:', cleanupError);
      }
    }
    return next(error);
  }
  res.status(201).json({ data: guideProfile });
}

function update(resource) {
  return async (req, res, next) => {
    try {
      const data = pickFields(req.body, resource.fields);
      if (!Object.keys(data).length) throw new HttpError(400, 'At least one valid field is required');
      const ref = db.collection(resource.collection).doc(req.params.id);
      const snapshot = await ref.get();
      if (!snapshot.exists) throw new HttpError(404, 'Record not found');

      if (resource.collection === 'users') {
        if (data.email !== undefined) {
          const user = await auth.updateUser(req.params.id, { email: data.email });
          data.email = user.email;
        }
        if (data.role !== undefined) {
          if (!['admin', 'guide', 'customer'].includes(data.role)) throw new HttpError(400, 'Invalid user role');
          const user = await auth.getUser(req.params.id);
          await auth.setCustomUserClaims(req.params.id, { ...user.customClaims, role: data.role });
        }
        if (data.status !== undefined) {
          if (!['active', 'disabled', 'blocked', 'inactive'].includes(data.status)) throw new HttpError(400, 'Invalid user status');
          await auth.updateUser(req.params.id, { disabled: data.status !== 'active' });
        }
      }

      data.updated_at = FieldValue.serverTimestamp();
      if (resource.collection === 'users') data.updatedAt = FieldValue.serverTimestamp();
      await ref.update(data);
      const updated = await ref.get();
      res.json({ data: serialize(documentData(updated)) });
    } catch (error) {
      next(error);
    }
  };
}

function remove(resource) {
  return async (req, res, next) => {
    try {
      const ref = db.collection(resource.collection).doc(req.params.id);
      const snapshot = await ref.get();
      if (!snapshot.exists) throw new HttpError(404, 'Record not found');
      if (resource.collection === 'users') await auth.deleteUser(req.params.id);
      await ref.delete();
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  };
}

function pickFields(body, fields) {
  return Object.fromEntries(fields
    .filter((field) => body[field] !== undefined)
    .map((field) => [field, body[field]]));
}

function parseFilter(field, value) {
  const numericFields = ['star_rating', 'beds', 'capacity', 'experience_years'];
  if (numericFields.includes(field) && /^\d+$/.test(String(value))) return Number(value);
  if (field === 'is_featured') return value === 'true';
  return value;
}

module.exports = router;
