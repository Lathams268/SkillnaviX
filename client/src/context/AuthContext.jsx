import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionNotice, setSessionNotice] = useState('');

  const refreshMe = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const data = await api.get('/auth/me');
      setUser(data.user);
      return data.user;
    } catch {
      setStoredToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  useEffect(() => {
    function handleSessionEnded(e) {
      setUser(null);
      setSessionNotice(
        e.detail?.message || 'Your session ended because another sign-in occurred.'
      );
    }
    window.addEventListener('skillnavix:session-ended', handleSessionEnded);
    return () => window.removeEventListener('skillnavix:session-ended', handleSessionEnded);
  }, []);

  const establishSession = useCallback((token, userData) => {
    setStoredToken(token);
    setUser(userData);
    setSessionNotice('');
  }, []);

  const signOut = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await api.post('/auth/signout', {});
      }
    } catch {
      // ignore signout network errors
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        sessionNotice,
        clearSessionNotice: () => setSessionNotice(''),
        establishSession,
        refreshMe,
        signOut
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
