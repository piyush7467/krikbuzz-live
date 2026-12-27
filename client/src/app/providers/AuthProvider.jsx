import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../../services/api';

const STORAGE_KEY = 'krikbuzz_auth';
const AuthContext = createContext(null);

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.user) {
      return { token: parsed.token, user: parsed.user };
    }
  } catch {
    // ignore storage errors
  }
  return { token: null, user: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStoredAuth);

  const persistAuth = useCallback((nextAuth) => {
    setAuth(nextAuth);
    try {
      if (nextAuth.token) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      persistAuth({ token: data.token, user: data.user });
      return data.user;
    },
    [persistAuth]
  );

  const signup = useCallback(
    async ({ email, password, name }) => {
      const data = await apiRequest('/auth/signup', {
        method: 'POST',
        body: { email, password, name },
      });
      persistAuth({ token: data.token, user: data.user });
      return data.user;
    },
    [persistAuth]
  );

  const logout = useCallback(() => {
    persistAuth({ token: null, user: null });
  }, [persistAuth]);

  const value = useMemo(
    () => ({
      token: auth.token,
      user: auth.user,
      isAuthenticated: Boolean(auth.token && auth.user),
      login,
      signup,
      logout,
    }),
    [auth, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

