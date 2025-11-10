import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

// 1. Create the Context
const AuthContext = createContext();

// 2. Create the Provider
// This component will wrap our entire app
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Loading on app start

  useEffect(() => {
    // This effect runs on app load to check if a token is valid
    const verifyToken = async () => {
      if (token) {
        try {
          // The API instance already has the interceptor to add the token
          const response = await api.get('/auth/me');
          setUser(response.data.user);
          setIsAuthenticated(true);
        } catch (error) {
          // Token was invalid
          console.error('Token verification failed:', error);
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
          setIsAuthenticated(false);
        }
      }
      setIsLoading(false); // Stop loading
    };

    verifyToken();
  }, [token]);

  const login = async (email, password) => {
    // This function will be called from the LoginPage
    const response = await api.post('/auth/login', { email, password });
    const { token, user } = response.data;

    localStorage.setItem('token', token);
    setToken(token);
    setUser(user);
    setIsAuthenticated(true);
    
    return response.data; // Return data in case we need it
  };

  const signup = async (name, email, password) => {
    // This function will be called from the SignupPage
    const response = await api.post('/auth/signup', { name, email, password });
    const { token, user } = response.data;
    
    localStorage.setItem('token', token);
    setToken(token);
    setUser(user);
    setIsAuthenticated(true);
    
    return response.data;
  };

  const logout = () => {
    // This function can be called from the Navbar
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    // No need for window.location here, we can redirect with react-router-dom
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// 3. Create a custom hook for easy consumption
// This avoids needing to import useContext and AuthContext in every component
export const useAuth = () => {
  return useContext(AuthContext);
};