import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [initialized, setInitialized] = useState(true);
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const status = await api.getAuthStatus();
      setInitialized(Boolean(status.initialized));
      setAdmin(status.authenticated ? status.admin : null);
    } catch {
      setAdmin(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });
    setAdmin(data.admin);
    setInitialized(true);
    return data.admin;
  }, []);

  const setup = useCallback(async (name, email, password) => {
    const data = await api.setupAdmin({ name, email, password });
    setAdmin(data.admin);
    setInitialized(true);
    return data.admin;
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setAdmin(null);
  }, []);

  const value = useMemo(
    () => ({
      initialized,
      admin,
      authenticated: Boolean(admin),
      checking,
      login,
      setup,
      logout,
      setAdmin,
      checkSession,
    }),
    [initialized, admin, checking, login, setup, logout, checkSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
