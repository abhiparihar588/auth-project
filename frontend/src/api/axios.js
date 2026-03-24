// src/api/axios.js
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Re-throw all errors so callers can handle them.
// Auth check 401s are handled silently in AuthProvider via validateStatus.
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default api;