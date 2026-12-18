import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 20000
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('fsd42_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (data?.errors && typeof data.errors === 'object') {
    const firstFieldErrors = Object.values(data.errors).filter(Boolean);
    if (firstFieldErrors.length > 0) {
      return `${data.message || 'Validation failed'}: ${firstFieldErrors.join(', ')}`;
    }
  }
  if (data?.message) {
    return data.message;
  }
  if (error?.message === 'Network Error') {
    return `Cannot reach backend server (${API_BASE_URL}). Please check if the backend is running.`;
  }
  return fallback;
}

export default apiClient;
