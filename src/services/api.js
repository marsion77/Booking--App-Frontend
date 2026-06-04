import axios from 'axios';
import toast from 'react-hot-toast';

// Ensure the base URL always ends with /api
const rawBase =
  import.meta.env.VITE_API_URL ||
  'https://backend-event-management-anh2.onrender.com/api';
const baseURL = rawBase.endsWith('/api')
  ? rawBase
  : rawBase.replace(/\/$/, '') + '/api';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global response error handler
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || 'Something went wrong';
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    toast.error(msg);
    return Promise.reject(err);
  }
);

export default api;
