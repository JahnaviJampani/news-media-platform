import api from './api';

const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

const adminRegister = async (userData) => {
  const response = await api.post('/auth/admin-register', userData);
  return response.data;
};

const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

const googleLogin = async (credential) => {
  const response = await api.post('/auth/google', {
    credential,
  });

  return response.data;
};

const logout = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

const forgotPassword = async (email) => {
  const response = await api.post('/auth/forgot-password', { email });
  return response.data;
};

const resetPassword = async (token, password) => {
  const response = await api.post(`/auth/reset-password/${token}`, { password });
  return response.data;
};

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