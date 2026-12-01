// One Axios instance for the whole app. It attaches the JWT and handles expired sessions.
import axios from 'axios';

export const API_ORIGIN = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// "Remember me" keeps the token in localStorage; otherwise it lasts only for this tab.
export const tokenStore = {
  get: () => localStorage.getItem('token') || sessionStorage.getItem('token'),
  set: (token, remember) => {
    tokenStore.clear();
    (remember ? localStorage : sessionStorage).setItem('token', token);
  },
  clear: () => {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
  },
};

const api = axios.create({ baseURL: `${API_ORIGIN}/api`, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes('login');
    if (error.response?.status === 401 && !isLogin) {
      tokenStore.clear();
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

// Turns any Axios error into a readable message.
export const errorMessage = (error) =>
  error.response?.data?.message ||
  (error.request ? 'Cannot reach the server. Is the backend running?' : error.message);

// Uploaded images live on the backend; sample images live in the frontend public folder.
export const imageUrl = (path) => {
  if (!path) return '/images/room-1.svg';
  return path.startsWith('/uploads/') ? `${API_ORIGIN}${path}` : path;
};

export default api;
