import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const STORAGE_KEY = 'admin_auth';

const AuthContext = createContext(null);

const getStoredAdmin = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const setStoredAdmin = (admin) => {
  if (admin) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(admin));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
};

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(getStoredAdmin);

  const login = useCallback((adminData) => {
    setAdmin(adminData);
    setStoredAdmin(adminData);
  }, []);

  const logout = useCallback(() => {
    setAdmin(null);
    setStoredAdmin(null);
  }, []);

  useEffect(() => {
    const stored = getStoredAdmin();
    if (stored && !admin) setAdmin(stored);
  }, [admin]);

  return (
    <AuthContext.Provider value={{ admin, login, logout, isAuthenticated: !!admin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
