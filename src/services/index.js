import api from './api';

export const villageService = {
  getVillages     : (params)       => api.get('/villages', { params }),
  getVillage      : (id)           => api.get(`/villages/${id}`),
  createVillage   : (data)         => api.post('/villages', data),
  updateVillage   : (id, data)     => api.put(`/villages/${id}`, data),
  assignAdmin     : (id, adminId)  => api.put(`/villages/${id}/assign-admin`, { adminId }),
};

export const categoryService = {
  getCategories   : ()             => api.get('/categories'),
  createCategory  : (data)         => api.post('/categories', data),
  updateCategory  : (id, data)     => api.put(`/categories/${id}`, data),
};

export const notifService = {
  getNotifications : (params)  => api.get('/notifications', { params }),
  getUnreadCount   : ()        => api.get('/notifications/unread-count'),
  markRead         : (id)      => api.put(`/notifications/${id}/read`),
  markAllRead      : ()        => api.put('/notifications/read-all'),
  deleteNotif      : (id)      => api.delete(`/notifications/${id}`),
};

export const uploadService = {
  uploadImage : (formData) => api.post('/upload/image', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadVideo : (formData) => api.post('/upload/video', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteFile  : (public_id) => api.delete('/upload', { data: { public_id } }),
};

export const adminService = {
  getDashboard      : ()           => api.get('/admin/dashboard'),
  getAnalytics      : (params)     => api.get('/admin/analytics', { params }),

  // Admin issue management
  getAdminIssues    : (params)     => api.get('/admin/issues', { params }),
  getAdminIssue     : (id)         => api.get(`/admin/issues/${id}`),
  updateStatus      : (id, data)   => api.put(`/admin/issues/${id}/status`, data),
  updatePriority    : (id, data)   => api.put(`/admin/issues/${id}/priority`, data),
  assignDepartment  : (id, data)   => api.put(`/admin/issues/${id}/assign`, data),
  deleteIssue       : (id)         => api.delete(`/admin/issues/${id}`),

  // Super admin user management
  getUsers          : (params)     => api.get('/admin/users', { params }),
  getUser           : (id)         => api.get(`/admin/users/${id}`),
  banUser           : (id, data)   => api.put(`/admin/users/${id}/ban`, data),
  changeUserRole    : (id, data)   => api.put(`/admin/users/${id}/role`, data),
};
