import axios from 'axios';
import _get from 'lodash/get';
import { getToken } from '../utils/auth';

const rawBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const baseURL = rawBase.replace(/\/?$/, '').endsWith('/api') ? rawBase.replace(/\/?$/, '') : rawBase.replace(/\/?$/, '') + '/api';
export const API_BASE = rawBase.replace(/\/api\/?$/, '').replace(/\/$/, '') || 'http://localhost:5000';

let onUnauthorized = null;
export const setUnauthorizedHandler = (cb) => {
  onUnauthorized = cb;
};

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use((response) => response, (error) => {
  if (_get(error, 'response.status') === 401 && onUnauthorized) {
    onUnauthorized();
  }
  return Promise.reject(error);
});

export const customerLogin = (mobile, password) =>
  api.post('/customer/login', { mobile, password }).then((res) => res.data);

export const customerRegister = (payload) =>
  api.post('/customer/register', payload).then((res) => res.data);

export const getCustomerServices = () =>
  api.get('/customer/services').then((res) => res.data);

export const getProvidersForService = (serviceId) =>
  api.get(`/customer/services/${serviceId}/providers`).then((res) => {
    const body = res?.data;
    if (!body) return [];
    if (Array.isArray(body)) return body;
    const list = body.data ?? body.providers;
    return Array.isArray(list) ? list : [];
  });

export const getCustomerBookings = (params) =>
  api.get('/customer/bookings', { params }).then((res) => res.data);

export const cancelCustomerBooking = (bookingId) =>
  api.patch(`/customer/bookings/${bookingId}/cancel`).then((res) => res.data);

export const createCustomerBooking = (payload) =>
  api.post('/customer/bookings', payload).then((res) => res.data);

export const createBookingOrder = (bookingId) =>
  api.post(`/customer/bookings/${bookingId}/create-order`).then((res) => res.data);

export const verifyBookingPayment = (bookingId, payload) =>
  api.post(`/customer/bookings/${bookingId}/verify-payment`, payload).then((res) => res.data);

export const getCustomerProfile = () =>
  api.get('/customer/me').then((res) => res.data);

export const updateCustomerProfile = (payload) =>
  api.patch('/customer/profile', payload).then((res) => res.data);

export const changeCustomerPassword = (payload) =>
  api.patch('/customer/change-password', payload).then((res) => res.data);

export const submitContact = (payload) =>
  api.post('/customer/contact', payload).then((res) => res.data);

export const getCustomerNotifications = (params) =>
  api.get('/customer/notifications', { params }).then((res) => res.data);

export const markCustomerNotificationRead = (id) =>
  api.patch(`/customer/notifications/${id}/read`).then((res) => res.data);

export const markCustomerNotificationsReadAll = () =>
  api.patch('/customer/notifications/read-all').then((res) => res.data);

export const clearCustomerNotifications = () =>
  api.delete('/customer/notifications/clear-all').then((res) => res.data);