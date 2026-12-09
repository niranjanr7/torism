const { applicationDefault, getApps, initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { FieldValue, getFirestore } = require('firebase-admin/firestore');
const config = require('./config');
const { HttpError } = require('./errors');

const app = getApps()[0] || initializeApp({
  credential: applicationDefault(),
  projectId: config.firebaseProjectId
});
const db = getFirestore(app);
const auth = getAuth(app);
const invalidTokenCodes = new Set([
  'auth/argument-error',
  'auth/id-token-expired',
  'auth/id-token-revoked',
  'auth/invalid-id-token',
  'auth/user-disabled'
]);

async function verifyFirebaseIdToken(token) {
  try {
    return await auth.verifyIdToken(token, true);
  } catch (error) {
    if (invalidTokenCodes.has(error.code)) {
      throw new HttpError(401, 'Invalid or expired Firebase ID token');
    }
    throw error;
  }
}

function documentData(snapshot) {
  return snapshot.exists ? { id: snapshot.id, ...snapshot.data() } : null;
}

function serialize(value) {
  if (value && typeof value.toDate === 'function') return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(serialize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, serialize(item)]));
  }
  return value;
}

module.exports = { auth, db, documentData, FieldValue, serialize, verifyFirebaseIdToken };
