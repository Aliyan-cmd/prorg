import axios from 'axios';

const BASE_URL = ((import.meta as any).env?.VITE_API_URL as string) || '/api/v1';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach JWT token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('prorg_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('prorg_token');
      localStorage.removeItem('prorg_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
