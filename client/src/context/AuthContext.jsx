import { useState, useCallback, useEffect } from 'react';
import { AuthContext } from './authContext';
import api from '../services/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/auth/me')
      .then((response) => {
        if (active) setUser(response.data.data.user);
      })
      .catch((error) => {
        if (!active) return;
        setUser(null);
        if (error.response?.status !== 401) {
          setAuthError('Could not verify your session. Check your connection and try again.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const refreshSession = useCallback(async () => {
    setIsLoading(true);
    setAuthError('');
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.data.user);
    } catch (error) {
      setUser(null);
      if (error.response?.status !== 401) {
        setAuthError('Could not verify your session. Check your connection and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const nextUser = response.data.data.user;
    setUser(nextUser);
    setAuthError('');
    return nextUser;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    const nextUser = response.data.data.user;
    setUser(nextUser);
    setAuthError('');
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    await api.post('/auth/logout');
    setUser(null);
  }, []);

  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      isAuthenticated,
      isLoading,
      authError,
      refreshSession,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
