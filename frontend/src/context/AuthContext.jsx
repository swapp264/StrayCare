import React, { createContext, useState, useEffect, useContext } from 'react';
import api, { setAccessToken } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on application load (silent refresh)
  const checkAuthStatus = async () => {
    try {
      const res = await api.post('/auth/refresh');
      const token = res.data.accessToken;
      setAccessToken(token);

      // Fetch user profile info
      const profileRes = await api.get('/auth/profile');
      setUser(profileRes.data.user);
    } catch (err) {
      console.log('No active session detected (unsigned refresh cookie).');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuthStatus();

    // Listen for logout events dispatched by Axios interceptor
    const handleAxiosLogout = () => {
      setUser(null);
      setAccessToken('');
    };

    window.addEventListener('auth-logout', handleAxiosLogout);
    return () => {
      window.removeEventListener('auth-logout', handleAxiosLogout);
    };
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { accessToken, user: userData } = res.data;
    setAccessToken(accessToken);
    setUser(userData);
    return userData;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    const { accessToken, user: registeredUser } = res.data;
    setAccessToken(accessToken);
    setUser(registeredUser);
    return registeredUser;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout request failed', err);
    } finally {
      setUser(null);
      setAccessToken('');
    }
  };

  // Profile refresh helper
  const refreshProfile = async () => {
    try {
      const res = await api.get('/auth/profile');
      setUser(res.data.user);
    } catch (err) {
      console.error('Failed to refresh profile', err);
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    refreshProfile,
    isAuthenticated: !!user,
    isNgo: user?.role === 'admin' || user?.role === 'agent',
    isAdmin: user?.role === 'admin'
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
