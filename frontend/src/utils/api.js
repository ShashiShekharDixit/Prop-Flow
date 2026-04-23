import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err.response?.data || err);
  }
);

// ── Auth ──────────────────────────────────────────────────
export const login           = d => api.post('/auth/login', d);
export const register        = d => api.post('/auth/register', d);
export const getMe           = () => api.get('/auth/me');
export const updateProfile   = d => api.put('/auth/profile', d);
export const changePassword  = d => api.put('/auth/password', d);

// ── Dashboard ─────────────────────────────────────────────
export const getAdminDashboard  = () => api.get('/dashboard/admin');
export const getOwnerDashboard  = () => api.get('/dashboard/owner');
export const getTenantDashboard = () => api.get('/dashboard/tenant');

// ── Properties ────────────────────────────────────────────
export const getProperties     = p => api.get('/properties', { params: p });
export const getProperty       = id => api.get(`/properties/${id}`);
export const createProperty    = d => api.post('/properties', d);
export const updateProperty    = (id, d) => api.put(`/properties/${id}`, d);
export const deleteProperty    = id => api.delete(`/properties/${id}`);
export const getPropertyStats  = () => api.get('/properties/stats');

// ── Tenants ───────────────────────────────────────────────
export const getTenants    = p => api.get('/tenants', { params: p });
export const getTenant     = id => api.get(`/tenants/${id}`);
export const createTenant  = d => api.post('/tenants', d);
export const updateTenant  = (id, d) => api.put(`/tenants/${id}`, d);
export const deleteTenant  = id => api.delete(`/tenants/${id}`);

// ── Leases ────────────────────────────────────────────────
export const getLeases          = p => api.get('/leases', { params: p });
export const getLease           = id => api.get(`/leases/${id}`);
export const createLease        = d => api.post('/leases', d);
export const updateLease        = (id, d) => api.put(`/leases/${id}`, d);
export const terminateLease     = (id, d) => api.put(`/leases/${id}/terminate`, d);
export const getExpiringLeases  = p => api.get('/leases/expiring', { params: p });

// ── Payments ──────────────────────────────────────────────
export const getPayments        = p => api.get('/payments', { params: p });
export const getPayment         = id => api.get(`/payments/${id}`);
export const createPayment      = d => api.post('/payments', d);
export const recordPayment      = (id, d) => api.put(`/payments/${id}/record`, d);
export const getPaymentSummary  = () => api.get('/payments/summary');
export const downloadInvoice    = id => api.get(`/payments/${id}/invoice`, { responseType: 'blob' });

// ── Maintenance ───────────────────────────────────────────
export const getMaintenanceRequests = p => api.get('/maintenance', { params: p });
export const getMaintenance         = id => api.get(`/maintenance/${id}`);
export const createMaintenance      = d => api.post('/maintenance', d);
export const updateMaintenance      = (id, d) => api.put(`/maintenance/${id}`, d);
export const getMaintenanceStats    = () => api.get('/maintenance/stats');

// ── Notifications ─────────────────────────────────────────
export const getNotifications    = p => api.get('/notifications', { params: p });
export const markNotifRead       = id => api.put(`/notifications/${id}/read`);
export const markAllNotifsRead   = () => api.put('/notifications/mark-all-read');

// ── Users (admin) ─────────────────────────────────────────
export const getUsers       = p => api.get('/users', { params: p });
export const toggleUser     = id => api.put(`/users/${id}/toggle`);

export default api;
