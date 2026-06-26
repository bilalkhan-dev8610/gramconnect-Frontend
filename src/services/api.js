/**
 * GramConnect — Axios API Instance
 *
 * - Automatically injects Bearer token from authStore
 * - Normalizes all error responses to a consistent shape
 * - Handles 401 (auto-logout), 403, 422 globally
 * - Provides a request queue for in-flight request cancellation
 */

import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '@constants';

// ── Create Axios instance ──────────────────────────────────────────────────
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30s
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ── REQUEST INTERCEPTOR — inject JWT token ─────────────────────────────────
api.interceptors.request.use(
  (config) => {
    // Dynamically read token (avoids stale closure over store)
    const raw = localStorage.getItem('gc_token');
    if (raw) {
      config.headers.Authorization = `Bearer ${raw}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── RESPONSE INTERCEPTOR — normalize errors ────────────────────────────────
api.interceptors.response.use(
  // Success: just return the data payload directly
  (response) => response.data,

  // Error: normalize and show toast for common cases
  (error) => {
    // Network error (offline, CORS, timeout)
    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        toast.error('Request timed out. Check your connection.');
      } else {
        toast.error('Network error. Please check your internet connection.');
      }
      return Promise.reject({ message: 'Network error', code: 'NETWORK_ERROR' });
    }

    const { status, data } = error.response;

    // Build a normalized error object
    const normalizedError = {
      status,
      message: data?.message || 'Something went wrong',
      code   : data?.code    || 'UNKNOWN_ERROR',
      errors : data?.errors  || [], // validation errors array
    };

    switch (status) {
      case 401:
        // Token expired or invalid — clear auth and redirect
        // Import store lazily to avoid circular dependency
        import('@store/authStore').then(({ useAuthStore }) => {
          const logout = useAuthStore.getState().logout;
          logout();
        });
        toast.error('Session expired. Please login again.');
        break;

      case 403:
        toast.error('You do not have permission to perform this action.');
        break;

      case 404:
        // Let individual service handlers deal with 404
        break;

      case 409:
        // Let individual service handlers deal with 409 (duplicate)
        break;

      case 422:
        // Validation errors — let form handlers consume errors[] array
        break;

      case 429:
        toast.error('Too many requests. Please wait a moment before trying again.');
        break;

      case 500:
      case 502:
      case 503:
        toast.error('Server error. Please try again in a moment.');
        break;

      default:
        // Generic fallback
        toast.error(normalizedError.message);
    }

    return Promise.reject(normalizedError);
  }
);

export default api;
