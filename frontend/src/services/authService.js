
import api from './api';

// Registers a new reader account.
const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

// Registers a new admin account using the admin registration endpoint.
const adminRegister = async (userData) => {
  const response = await api.post('/auth/admin-register', userData);
  return response.data;
};

// Authenticates a user using their login credentials.
const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

// Authenticates a user through Google using the received credential.
const googleLogin = async (credential) => {
  const response = await api.post('/auth/google', {
    credential,
  });

  return response.data;
};

// Logs out the current user by calling the backend logout endpoint.
const logout = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

// Retrieves the currently authenticated user's details.
const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

// Sends a password-reset request for the provided email address.
const forgotPassword = async (email) => {
  const response = await api.post('/auth/forgot-password', { email });
  return response.data;
};

// Resets the user's password using the token and new password.
const resetPassword = async (token, password) => {
  const response = await api.post(`/auth/reset-password/${token}`, { password });
  return response.data;
};

// Groups all authentication-related API functions into one service object.
const authService = {
  register,
  adminRegister,
  login,
  googleLogin,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword,
};

export default authService;
