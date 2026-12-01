// Global login state (the "Auth / Login context"), shared using useContext.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { tokenStore } from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // On page refresh, ask the server who the saved token belongs to.
  useEffect(() => {
    if (!tokenStore.get()) return;
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  const startSession = (data, remember) => {
    tokenStore.set(data.token, remember);
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password, remember, asAdmin = false) => {
    const { data } = await api.post(asAdmin ? '/auth/admin/login' : '/auth/login', { email, password });
    return startSession(data, remember);
  };

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    return startSession(data, false);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}
