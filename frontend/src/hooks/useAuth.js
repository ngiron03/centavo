import { useCallback, useState } from 'react';
import {
  getStoredSession,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../services/AuthService.js';

export function useAuth() {
  const [session, setSession] = useState(() => getStoredSession());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const login = useCallback(async (credentials) => {
    setIsLoading(true);
    setError('');
    try {
      const nextSession = await loginRequest(credentials);
      setSession(nextSession);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible iniciar sesión.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (credentials) => {
    setIsLoading(true);
    setError('');
    try {
      const nextSession = await registerRequest(credentials);
      setSession(nextSession);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible crear la cuenta.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await logoutRequest();
      setSession(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    user: session?.user ?? null,
    isAuthenticated: Boolean(session),
    isLoading,
    error,
    login,
    register,
    logout,
  };
}
