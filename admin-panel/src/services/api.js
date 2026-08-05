import axios from 'axios';

const rawBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const baseURL = rawBase.replace(/\/?$/, '') + '/api';
export const API_BASE = rawBase.replace(/\/api\/?$/, '').replace(/\/$/, '') || 'http://localhost:5000';

const ADMIN_STORAGE_KEY = 'admin_auth';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    const admin = raw ? JSON.parse(raw) : null;
    if (admin?.id) {
      config.headers['X-Admin-Id'] = admin.id;
    }
  } catch (_) {
    /* ignore */
  }
  return config;
});

export const adminLogin = (mobile, password) =>
  api.post('/admin/login', { mobile, password }).then((res) => res.data);

export const adminRegister = (mobile, password, reset = false) =>
  api
    .post(`/admin/register${reset ? '?reset=1' : ''}`, { mobile, password })
    .then((res) => res.data);

export const adminForgotPassword = (mobile, newPassword) =>
  api.post('/admin/forgot-password', { mobile, newPassword }).then((res) => res.data);

export const getDashboardStats = () =>
  api.get('/admin/dashboard-stats').then((res) => res.data);

// ─── Services ──────────────────────────────────────
export const getServices = (params) =>
  api.get('/admin/services', { params }).then((res) => res.data);

export const createService = (formData) =>
  api.post('/admin/services', formData).then((res) => res.data);

export const updateService = (id, formData) =>
  api.put(`/admin/services/${id}`, formData).then((res) => res.data);

export const deleteService = (id) =>
  api.delete(`/admin/services/${id}`).then((res) => res.data);

export const toggleService = (id) =>
  api.patch(`/admin/services/${id}/toggle`).then((res) => res.data);

// ─── Providers ─────────────────────────────────────
export const getProviders = (params) =>
  api.get('/admin/providers', { params }).then((res) => res.data);

export const getProvider = (id) =>
  api.get(`/admin/providers/${id}`).then((res) => res.data);

export const createProvider = (data) =>
  api.post('/admin/providers', data).then((res) => res.data);

export const updateProvider = (id, data) =>
  api.put(`/admin/providers/${id}`, data).then((res) => res.data);

export const updateProviderStatus = (id, status) =>
  api.patch(`/admin/providers/${id}/status`, { status }).then((res) => res.data);

export const deleteProvider = (id) =>
  api.delete(`/admin/providers/${id}`).then((res) => res.data);

// ─── Customers ─────────────────────────────────────
export const getCustomers = () =>
  api.get('/admin/customers').then((res) => res.data);

// ─── Bookings ──────────────────────────────────────
export const getBookings = (params) =>
  api.get('/admin/bookings', { params }).then((res) => res.data);

export const getBooking = (id) =>
  api.get(`/admin/bookings/${id}`).then((res) => res.data);

export const updateBookingStatus = (id, status, cancelReason) =>
  api.patch(`/admin/bookings/${id}/status`, { status, cancelReason }).then((res) => res.data);

export const updateBookingPayment = (id, paymentStatus, paymentId) =>
  api.patch(`/admin/bookings/${id}/payment`, { paymentStatus, paymentId }).then((res) => res.data);

export const deleteBooking = (id) =>
  api.delete(`/admin/bookings/${id}`).then((res) => res.data);

// ─── Contacts ───────────────────────────────────────
export const getContacts = () =>
  api.get('/admin/contacts').then((res) => res.data);

export const resolveContact = (id) =>
  api.patch(`/admin/contacts/${id}/resolve`).then((res) => res.data);

export const updateContactStatus = (id, status) =>
  api.patch(`/admin/contacts/${id}/status`, { status }).then((res) => res.data);

export const getAdminNotifications = (params) =>
  api.get('/admin/notifications', { params }).then((res) => res.data);

export const markAdminNotificationRead = (id) =>
  api.patch(`/admin/notifications/${id}/read`).then((res) => res.data);

export const markAdminNotificationsReadAll = () =>
  api.patch('/admin/notifications/read-all').then((res) => res.data);
