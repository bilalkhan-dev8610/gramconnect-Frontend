import api from './api';

const issueService = {
  getIssues      : (params)       => api.get('/issues', { params }),
  getIssue       : (id)           => api.get(`/issues/${id}`),
  createIssue    : (data)         => api.post('/issues', data),
  updateIssue    : (id, data)     => api.put(`/issues/${id}`, data),
  deleteIssue    : (id)           => api.delete(`/issues/${id}`),
  toggleSupport  : (id)           => api.post(`/issues/${id}/support`),
  getSupporters  : (id, params)   => api.get(`/issues/${id}/supporters`, { params }),
  getMyIssues    : (params)       => api.get('/issues/my/issues', { params }),

  // Comments
  getComments    : (id, params)   => api.get(`/issues/${id}/comments`, { params }),
  addComment     : (id, text)     => api.post(`/issues/${id}/comments`, { text }),
  updateComment  : (id, cid, text)=> api.put(`/issues/${id}/comments/${cid}`, { text }),
  deleteComment  : (id, cid)      => api.delete(`/issues/${id}/comments/${cid}`),
};

export default issueService;
