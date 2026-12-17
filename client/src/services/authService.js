import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { api } from '../api';
import { auth, getFirestoreDb } from '../firebase/config';

const validRoles = new Set(['admin', 'customer', 'guide']);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export class AuthServiceError extends Error {
  constructor(code, message, role) {
    super(message);
    this.name = 'AuthServiceError';
    this.code = code;
    this.role = role;
  }
}

export function getAuthErrorMessage(error) {
  if (error?.code === 'role-mismatch') {
    return `This account is registered as a ${error.role}. Please select the correct login type.`;
  }
  if (error?.code === 'invalid-credentials' ||
      ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found'].includes(error?.code)) {
    return 'Email or password is incorrect.';
  }
  if (error?.code === 'account-disabled' || error?.code === 'auth/user-disabled') {
    return 'This account is disabled. Please contact an administrator.';
  }
  if (error?.code === 'profile-missing') {
    return 'We couldn’t find a profile for this account. Please contact an administrator or create a Traveller account.';
  }
  if (error?.code === 'invalid-role') {
    return 'This account has an invalid role. Please contact an administrator.';
  }
  if (error?.code === 'profile-unavailable' || error?.code === 'auth/network-request-failed') {
    return 'We couldn’t verify your account. Check your connection and try again.';
  }
  if (error?.code === 'auth/operation-not-allowed') {
    return 'This sign-in provider is disabled for this Firebase project. Enable it in Firebase Console under Authentication → Sign-in method.';
  }
  if (error?.code === 'auth/email-already-in-use') {
    return 'An account already exists for this email. Try signing in instead.';
  }
  if (error?.code === 'auth/weak-password') {
    return 'Choose a stronger password with at least 8 characters.';
  }
  if (error?.code === 'auth/invalid-email') {
    return 'That email address doesn’t look quite right.';
  }
  return error?.message || 'We couldn’t sign you in. Please try again.';
}

export async function getUserProfile(uid) {
  let snapshot;
  try {
    const [{ doc, getDoc }, db] = await Promise.all([
      import('firebase/firestore'),
      getFirestoreDb()
    ]);
    snapshot = await getDoc(doc(db, 'users', uid));
  } catch {
    throw new AuthServiceError('profile-unavailable', 'Could not read the account profile.');
  }
  if (!snapshot.exists()) {
    throw new AuthServiceError('profile-missing', 'Account profile does not exist.');
  }

  const profile = { ...snapshot.data(), uid: snapshot.id, id: snapshot.id };
  if (profile.status !== 'active') {
    throw new AuthServiceError('account-disabled', 'Account is disabled.');
  }
  if (!validRoles.has(profile.role)) {
    throw new AuthServiceError('invalid-role', 'Account role is invalid.');
  }
  return profile;
}

async function verifyPersona(user, selectedRole) {
  let profile;
  try {
    profile = await getUserProfile(user.uid);
  } catch (error) {
    await signOut(auth);
    throw error;
  }

  if (profile.role !== selectedRole) {
    await signOut(auth);
    throw new AuthServiceError('role-mismatch', 'Selected role does not match the account.', profile.role);
  }
  return profile;
}

export async function signInWithEmail(email, password, selectedRole, rememberMe) {
  try {
    await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    const profile = await verifyPersona(credential.user, selectedRole);
    return { user: credential.user, profile };
  } catch (error) {
    if (error instanceof AuthServiceError) throw error;
    if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found'].includes(error.code)) {
      throw new AuthServiceError('invalid-credentials', 'Email or password is incorrect.');
    }
    if (error.code === 'auth/user-disabled') {
      throw new AuthServiceError('account-disabled', 'Account is disabled.');
    }
    throw error;
  }
}

async function createCustomerProfile(user, name, phone = '') {
  await api('/auth/register', {
    method: 'POST',
    body: { name: name || user.displayName || user.email?.split('@')[0] || 'Traveller', phone }
  });
  return getUserProfile(user.uid);
}

export async function registerTraveller({ name, email, phone, password }) {
  let user;
  try {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    user = credential.user;
  } catch (error) {
    if (error.code !== 'auth/email-already-in-use') throw error;

    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    user = credential.user;
    let profileMissing = false;
    try {
      await getUserProfile(user.uid);
    } catch (profileError) {
      if (profileError.code !== 'profile-missing') {
        await signOut(auth);
        throw profileError;
      }
      profileMissing = true;
    }
    if (!profileMissing) {
      await signOut(auth);
      throw new AuthServiceError(
        'auth/email-already-in-use',
        'An account already exists for this email. Try signing in instead.'
      );
    }
  }

  try {
    const profile = await createCustomerProfile(user, name.trim(), phone.trim());
    return { user, profile };
  } catch (error) {
    await signOut(auth);
    throw error;
  }
}

export async function signInWithGoogle(rememberMe) {
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
  const credential = await signInWithPopup(auth, googleProvider);
  const isNewUser = getAdditionalUserInfo(credential)?.isNewUser;
  let profile;
  try {
    profile = await getUserProfile(credential.user.uid);
  } catch (error) {
    if (error.code !== 'profile-missing' || !isNewUser) {
      await signOut(auth);
      throw error;
    }
    try {
      profile = await createCustomerProfile(credential.user);
    } catch (registrationError) {
      await signOut(auth);
      throw registrationError;
    }
  }
  if (profile.role !== 'customer') {
    await signOut(auth);
    throw new AuthServiceError('role-mismatch', 'Selected role does not match the account.', profile.role);
  }
  return { user: credential.user, profile };
}

export function resetPassword(email) {
  return sendPasswordResetEmail(auth, email.trim());
}

export function signOutUser() {
  return signOut(auth);
}
