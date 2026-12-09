import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/config';
import {
  getAuthErrorMessage,
  getUserProfile,
  registerTraveller,
  resetPassword as sendResetEmail,
  signInWithEmail,
  signInWithGoogle,
  signOutUser
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const authActionInProgress = useRef(false);
  const sessionVersion = useRef(0);

  useEffect(() => onAuthStateChanged(auth, async (user) => {
    if (authActionInProgress.current) return;
    const version = ++sessionVersion.current;
    setFirebaseUser(user);
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const restoredProfile = await getUserProfile(user.uid);
      if (version !== sessionVersion.current || authActionInProgress.current) return;
      setProfile(restoredProfile);
      setSessionError('');
    } catch (error) {
      if (version !== sessionVersion.current || authActionInProgress.current) return;
      setSessionError(getAuthErrorMessage(error));
      await signOutUser();
      setFirebaseUser(null);
      setProfile(null);
    } finally {
      if (version === sessionVersion.current && !authActionInProgress.current) setLoading(false);
    }
  }), []);

  async function runAuthAction(action) {
    authActionInProgress.current = true;
    sessionVersion.current += 1;
    setLoading(true);
    setSessionError('');
    try {
      const result = await action();
      setFirebaseUser(result.user);
      setProfile(result.profile);
      return result.profile;
    } catch (error) {
      setFirebaseUser(auth.currentUser);
      setProfile(null);
      throw error;
    } finally {
      authActionInProgress.current = false;
      setLoading(false);
    }
  }

  function login(email, password, role, rememberMe) {
    return runAuthAction(() => signInWithEmail(email, password, role, rememberMe));
  }

  function loginWithGoogle(rememberMe) {
    return runAuthAction(() => signInWithGoogle(rememberMe));
  }

  function register(details) {
    return runAuthAction(() => registerTraveller(details));
  }

  async function logout() {
    authActionInProgress.current = true;
    sessionVersion.current += 1;
    try {
      await signOutUser();
      setFirebaseUser(null);
      setProfile(null);
      setSessionError('');
    } finally {
      authActionInProgress.current = false;
      setLoading(false);
    }
  }

  const value = useMemo(() => ({
    firebaseUser,
    profile,
    loading,
    sessionError,
    login,
    loginWithGoogle,
    register,
    logout,
    resetPassword: sendResetEmail,
    clearSessionError: () => setSessionError(''),
    setProfile
  }), [firebaseUser, profile, loading, sessionError]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
