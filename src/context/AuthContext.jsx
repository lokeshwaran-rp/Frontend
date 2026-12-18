import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { fetchCurrentUser, loginUser as loginApi, registerUser as registerApi } from '../api/authApi';

const AuthContext = createContext(null);

const TOKEN_KEY = 'fsd42_token';
const USER_KEY = 'fsd42_user';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const persistSession = useCallback((authData) => {
    localStorage.setItem(TOKEN_KEY, authData.token);
    localStorage.setItem(USER_KEY, JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const currentUser = await fetchCurrentUser();
        if (active) {
          setUser(currentUser);
          localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
        }
      } catch {
        if (active) {
          logout();
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [token, logout]);

  const login = async (credentials) => {
    const authData = await loginApi(credentials);
    persistSession(authData);
    return authData;
  };

  const register = async (payload) => {
    const authData = await registerApi(payload);
    persistSession(authData);
    return authData;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAuthenticated: Boolean(token && user) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
