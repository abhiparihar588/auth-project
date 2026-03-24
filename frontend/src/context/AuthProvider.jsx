// src/context/AuthProvider.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/axios';
import { AuthContext } from './AuthContext';

// Lightweight flag persisted across page loads.
// Existence means "we might have an active session — check the server".
// Absence means "definitely not logged in — skip the network call entirely".
const SESSION_HINT_KEY = 'session_hint';
// Public paths that never have an authenticated session on initial load.
// Any path NOT in this list is treated as potentially post-login (e.g. after OAuth redirect).
const PUBLIC_PATHS = ['/login', '/signup', '/verify-otp', '/forgot-password', '/reset-password', '/'];
const setSessionHint = () => localStorage.setItem(SESSION_HINT_KEY, '1');
const clearSessionHint = () => localStorage.removeItem(SESSION_HINT_KEY);
const hasSessionHint = () => {
  if (localStorage.getItem(SESSION_HINT_KEY)) return true;
  // Auto-set when landing on a protected path (e.g. after Google OAuth redirect)
  const isPublic = PUBLIC_PATHS.includes(window.location.pathname);
  if (!isPublic) {
    setSessionHint();
    return true;
  }
  return false;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isMounted = useRef(true);

  // Only contacts the server when there's a session hint stored in localStorage.
  // This eliminates the 401 console errors entirely for users who are not logged in,
  // because the browser only logs 4xx errors when a request is actually made.
  const checkAuthStatus = useCallback(async () => {
    if (!hasSessionHint()) {
      // No session has ever been established — skip the API call completely
      if (isMounted.current) {
        setUser(null);
        setLoading(false);
      }
      return;
    }

    try {
      const profileRes = await api.get('/users/profile', {
        validateStatus: (s) => s < 500,
      });

      if (profileRes.status === 200) {
        if (isMounted.current) setUser(profileRes.data);
        return;
      }

      // Access token expired — attempt a silent refresh
      if (profileRes.status === 401) {
        const refreshRes = await api.post('/auth/refresh', null, {
          validateStatus: (s) => s < 500,
        });

        if (refreshRes.status === 200) {
          const retryRes = await api.get('/users/profile');
          if (isMounted.current) setUser(retryRes.data);
          return;
        }
      }

      // Refresh also failed — session is truly gone
      clearSessionHint();
      if (isMounted.current) setUser(null);
    } catch (err) {
      // Only unexpected errors (network down, 5xx, etc.) land here
      if (isMounted.current) setUser(null);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    checkAuthStatus();
    return () => {
      isMounted.current = false;
    };
  }, [checkAuthStatus]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setSessionHint();
    setUser(data);
    return data;
  };

  const signup = async (userData) => {
    const { data } = await api.post('/auth/signup', userData);
    return data;
  };

  const verifyOTP = async (email, otp) => {
    const { data } = await api.post('/auth/verify-otp', { email, otp });
    setSessionHint();
    setUser(data);
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearSessionHint();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, verifyOTP, logout, checkAuthStatus }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};