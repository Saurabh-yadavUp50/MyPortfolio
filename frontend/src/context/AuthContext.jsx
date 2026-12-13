import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authAPI, hasStoredAuthToken, setStoredAuthToken } from '../services/api';

const AuthContext = createContext(null);

function shouldAutoCheckSession() {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.startsWith('/admin') || hasStoredAuthToken();
}

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(() => shouldAutoCheckSession());

  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await authAPI.me();
      setAdmin(data?.admin || null);
    } catch {
      setAdmin(null);
    } finally {
      setChecked(true);
      setLoading(false);
    }
  }, []);

  const ensureSession = useCallback(async () => {
    if (!checked) {
      await checkSession();
    }
  }, [checked, checkSession]);

  useEffect(() => {
    if (shouldAutoCheckSession()) {
      checkSession();
    }
  }, [checkSession]);

  const login = async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    if (data?.token) {
      setStoredAuthToken(data.token);
    }
    setAdmin(data?.admin || null);
    setChecked(true);
    return data;
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } finally {
      setStoredAuthToken(null);
      setAdmin(null);
      setChecked(true);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        loading,
        checked,
        login,
        logout,
        checkSession,
        ensureSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
