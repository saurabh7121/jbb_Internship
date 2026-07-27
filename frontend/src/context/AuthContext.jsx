import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState({
    isAuthenticated: false,
    role: null,
    email: null,
    loading: true,
  });

  useEffect(() => {
    // Check local storage on mount to restore session
    const token = localStorage.getItem('access_token');
    const role = localStorage.getItem('user_role');
    const email = localStorage.getItem('user_email');

    if (token && role && email) {
      setUser({
        isAuthenticated: true,
        role,
        email,
        loading: false,
      });
    } else {
      setUser({
        isAuthenticated: false,
        role: null,
        email: null,
        loading: false,
      });
    }
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token } = response.data.data;
      
      // Extract claims from JWT payload segment
      const payloadBase64 = access_token.split('.')[1];
      const decodedPayload = JSON.parse(atob(payloadBase64));
      const role = decodedPayload.role || 'customer';

      localStorage.setItem('access_token', access_token);
      localStorage.setItem('user_role', role);
      localStorage.setItem('user_email', email);

      setUser({
        isAuthenticated: true,
        role,
        email,
        loading: false,
      });

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Login credentials invalid';
      return { success: false, message };
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_email');
    setUser({
      isAuthenticated: false,
      role: null,
      email: null,
      loading: false,
    });
  };

  const register = async (email, password, firstName, lastName, phone) => {
    try {
      await api.post('/auth/register', {
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        phone,
      });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration details rejected';
      return { success: false, message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {!user.loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
