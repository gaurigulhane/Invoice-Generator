import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import api, { getStoredToken, setStoredToken } from '../services/api.js';

const AuthContext = createContext(undefined);

const USER_STORAGE_KEY = 'invoice_generator_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const loadStoredSession = useCallback(async () => {
    const token = getStoredToken();
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);

    if (!token) {
      setIsLoading(false);
      return;
    }

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    try {
      const response = await api.get('/auth/me');
      setUser(response.data.user);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data.user));
    } catch (error) {
      console.error('Failed to load session', error);
      setStoredToken(null);
      localStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStoredSession();
  }, [loadStoredSession]);

  const handleAuthSuccess = useCallback((data) => {
    setStoredToken(data.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
    setUser(data.user);
    setAuthError(null);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      setAuthError(null);
      const response = await api.post('/auth/login', { email, password });
      handleAuthSuccess(response.data);
      return response.data;
    },
    [handleAuthSuccess]
  );

  const register = useCallback(
    async (payload) => {
      setAuthError(null);
      const response = await api.post('/auth/register', payload);
      handleAuthSuccess(response.data);
      return response.data;
    },
    [handleAuthSuccess]
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      authError,
      setAuthError,
      login,
      register,
      logout,
      refreshProfile: loadStoredSession,
    }),
    [user, isLoading, authError, login, register, logout, loadStoredSession]
  );

  if (isLoading) {
    return <div className="app-loading">Loading session...</div>;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

