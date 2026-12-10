require('dotenv').config();
const { auth, db, FieldValue } = require('../db');

async function main() {
  const { GUIDE_NAME, GUIDE_EMAIL, GUIDE_PHONE, GUIDE_PASSWORD } = process.env;
  if (typeof GUIDE_NAME !== 'string' || !GUIDE_NAME.trim() ||
      typeof GUIDE_EMAIL !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(GUIDE_EMAIL) ||
      typeof GUIDE_PASSWORD !== 'string' || GUIDE_PASSWORD.length < 8) {
    throw new Error('Set GUIDE_NAME, GUIDE_EMAIL, and GUIDE_PASSWORD (minimum 8 characters)');
  }

  const user = await auth.createUser({
    displayName: GUIDE_NAME.trim(),
    email: GUIDE_EMAIL.trim().toLowerCase(),
    password: GUIDE_PASSWORD
  });

  try {
    await auth.setCustomUserClaims(user.uid, { role: 'guide' });
    const batch = db.batch();
    batch.set(db.collection('users').doc(user.uid), {
      uid: user.uid,
      name: GUIDE_NAME.trim(),
      email: user.email,
      phone: GUIDE_PHONE || '',
      role: 'guide',
      status: 'active',
      photoURL: '',
      kyc_status: 'unverified',
      created_at: FieldValue.serverTimestamp(),
      updated_at: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
    batch.set(db.collection('guides').doc(user.uid), {
      user_id: user.uid,
      languages: [],
      expertise: '',
      experience_years: 0,
      employment_type: 'full_time',
      fee: 0,
      availability: 'free',
      created_at: FieldValue.serverTimestamp(),
      updated_at: FieldValue.serverTimestamp()
    });
    await batch.commit();
  } catch (error) {
    await auth.deleteUser(user.uid);
    throw error;
  }

  console.log(`Created Firebase tour guide account and profile ${user.uid}`);
}

main()
  .catch((error) => {
    console.error('Unable to create tour guide:', error.message);
    process.exitCode = 1;
  })
  .finally(() => db.terminate());
