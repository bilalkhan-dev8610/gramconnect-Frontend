import api from './api';

const authService = {
  register       : (data)         => api.post('/auth/register', data),
  login          : (data)         => api.post('/auth/login', data),
  getMe          : ()             => api.get('/auth/me'),
  updateMe       : (data)         => api.put('/auth/me', data),
  updateAvatar   : (formData)     => api.put('/auth/me/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  changePassword : (data)         => api.put('/auth/me/change-password', data),
  verifyEmail    : (token)        => api.get(`/auth/verify-email/${token}`),
  forgotPassword : (email)        => api.post('/auth/forgot-password', { email }),
  resetPassword  : (token, data)  => api.post(`/auth/reset-password/${token}`, data),
};

export default authService;
