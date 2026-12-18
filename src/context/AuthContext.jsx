import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import { authService, isFirebaseConfigured, loadInitialStore } from '../services/api';

const AuthContext = createContext(null);
const SESSION_KEY = 'scribemate_session_user_v1';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (isFirebaseConfigured) return null;
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const authenticating = useRef(false);
  const sessionVersion = useRef(0);

  // Persist Demo Mode session locally
  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, [user]);

  // Listen to live Firebase Auth state when connected
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return undefined;
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      // Explicit sign-in and registration own profile loading until they finish.
      // Firebase announces a new account before its Firestore profile exists.
      if (authenticating.current) return;
      const version = ++sessionVersion.current;
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const profile = await authService.fetchUserProfile(fbUser, { allowFallback: false });
        if (version === sessionVersion.current) setUser(profile);
      } catch (error) {
        if (version === sessionVersion.current) {
          console.error('Firebase profile load failed', error.code || error.message);
          setUser(null);
        }
      } finally {
        if (version === sessionVersion.current) setLoading(false);
      }
    });
    return () => {
      sessionVersion.current++;
      unsubscribe();
    };
  }, []);

  const authenticate = useCallback(async (operation) => {
    if (authenticating.current) throw new Error('Sign-in is already in progress.');
    authenticating.current = true;
    sessionVersion.current++;
    setLoading(true);
    try {
      const loggedUser = await operation();
      setUser(loggedUser);
      return loggedUser;
    } finally {
      authenticating.current = false;
      setLoading(false);
    }
  }, []);

  const login = useCallback((email, password) =>
    authenticate(() => authService.login(email, password)), [authenticate]);

  const loginAsDemoRole = useCallback((role) => {
    if (isFirebaseConfigured) return null;
    const store = loadInitialStore();
    const demoUser = store.users.find((u) => u.role === role && u.accountStatus !== 'Blocked');
    if (demoUser) {
      setUser(demoUser);
    }
    return demoUser;
  }, []);

  const register = useCallback((payload) =>
    authenticate(() => authService.register(payload)), [authenticate]);

  const updateCurrentUser = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      if (isFirebaseConfigured && prev.id) {
        authService.updateUserProfile(prev.id, patch).catch(() => {});
      }
      return updated;
    });
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode: !isFirebaseConfigured,
        login,
        loginAsDemoRole,
        register,
        updateCurrentUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
