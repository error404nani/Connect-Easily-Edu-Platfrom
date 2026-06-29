import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// Users (admin)
export const getUsers = (params) => api.get('/users', { params });
export const getUser = (id) => api.get(`/users/${id}`);
export const updateUser = (id, data) => api.patch(`/users/${id}`, data);
export const deactivateUser = (id) => api.delete(`/users/${id}`);

// Resources
export const getResources = (params) => api.get('/resources', { params });
export const getResource = (id, download = false, preview = false) =>
  api.get(`/resources/${id}${download ? '?download=true' : ''}${download && preview ? '&preview=true' : ''}`, { responseType: download ? 'blob' : 'json' });
export const createResource = (formData) =>
  api.post('/resources', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteResource = (id) => api.delete(`/resources/${id}`);

// Inquiries
export const getInquiries = (params) => api.get('/inquiries', { params });
export const getInquiry = (id) => api.get(`/inquiries/${id}`);
export const createInquiry = (data) => api.post('/inquiries', data);
export const respondToInquiry = (id, responseText) => api.patch(`/inquiries/${id}/respond`, { responseText });
export const updateInquiryStatus = (id, status) => api.patch(`/inquiries/${id}/status`, { status });

// Sessions
export const getSessions = (params) => api.get('/sessions', { params });
export const getFacultyList = () => api.get('/sessions/faculty');
export const getSession = (id) => api.get(`/sessions/${id}`);
export const createSessionRequest = (data) => api.post('/sessions', data);
export const updateSession = (id, data) => api.patch(`/sessions/${id}`, data);

export default api;
