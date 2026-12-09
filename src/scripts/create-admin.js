require('dotenv').config();
const { auth, db, FieldValue } = require('../db');

async function main() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD (minimum 8 characters)');
  }
  const user = await auth.createUser({
    displayName: ADMIN_NAME.trim(),
    email: ADMIN_EMAIL.trim().toLowerCase(),
    password: ADMIN_PASSWORD
  });
  try {
    await auth.setCustomUserClaims(user.uid, { role: 'admin' });
    await db.collection('users').doc(user.uid).set({
      uid: user.uid,
      name: ADMIN_NAME.trim(),
      email: user.email,
      phone: ADMIN_PHONE || '',
      role: 'admin',
      status: 'active',
      photoURL: '',
      kyc_status: 'unverified',
      created_at: FieldValue.serverTimestamp(),
      updated_at: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
  } catch (error) {
    await auth.deleteUser(user.uid);
    throw error;
  }
  console.log(`Created Firebase administrator account ${user.uid}`);
}

main()
  .catch((error) => {
    console.error('Unable to create administrator:', error.message);
    process.exitCode = 1;
  })
  .finally(() => db.terminate());
