import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000/api';

const client = axios.create({ baseURL: API_BASE_URL, timeout: 30000 });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('erp_auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const adminApi = {
  getUsers: () => client.get('/admin/users'),
  inviteUser: (payload) => client.post('/admin/users', payload),
  updateUser: (id, payload) => client.put(`/admin/users/${id}`, payload),
  getRoles: () => client.get('/admin/roles'),
  updateRole: (role, permissions) => client.put(`/admin/roles/${role}`, { permissions }),
  getSessions: () => client.get('/admin/sessions'),
  revokeAllSessions: () => client.post('/admin/sessions/revoke-all'),
  getAudit: (params = {}) => client.get('/admin/audit', { params }),
  exportData: (type) => client.get(`/admin/data/export`, { params: { type } }),
  deleteTestData: (confirmText) => client.post('/admin/data/delete-test', { confirmText }),
  changePassword: (payload) => client.post('/admin/security/password', payload),
};

export default client;