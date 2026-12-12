import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('erp_auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const integrationsApi = {
  getConnections: () => client.get('/integrations/connections'),
  getSyncLogs: (params = {}) => client.get('/integrations/logs', { params }),
  startOAuth: (platform) => client.get(`/integrations/oauth/${platform}/start`),
  completeOAuth: (platform, payload) => client.post(`/integrations/oauth/${platform}/callback`, payload),
  syncNow: (platform) => client.post(`/integrations/sync/${platform}`),
  syncAll: () => client.post('/integrations/sync'),
  updateSettings: (platform, settings) => client.put(`/integrations/${platform}/settings`, settings),
  disconnect: (platform) => client.post(`/integrations/${platform}/disconnect`),
  getSkuMappings: () => client.get('/integrations/sku-mappings'),
  saveSkuMappings: (mappings) => client.put('/integrations/sku-mappings', { mappings }),
};

export default client;