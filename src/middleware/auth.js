const { db, documentData, verifyFirebaseIdToken } = require('../db');
const { HttpError } = require('../errors');

async function authenticate(req, res, next) {
  try {
    const header = req.get('authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) throw new HttpError(401, 'Authentication required');

    const claims = await verifyFirebaseIdToken(token);

    const snapshot = await db.collection('users').doc(claims.uid).get();
    const profile = documentData(snapshot);
    if (!profile || profile.status !== 'active') {
      throw new HttpError(401, 'User account is unavailable');
    }
    req.user = {
      id: claims.uid,
      name: profile.name || claims.name || '',
      email: profile.email || claims.email || '',
      phone: profile.phone || '',
      role: profile.role,
      status: profile.status
    };
    next();
  } catch (error) {
    next(error);
  }
}

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new HttpError(403, 'You do not have permission to perform this action'));
    }
    next();
  };
}

module.exports = { authenticate, allowRoles };
