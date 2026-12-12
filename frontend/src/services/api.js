import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const AUTH_TOKEN_KEY = 'saurabh_moderator_token';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  try {
    const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access errors
  }
  return config;
});

export function setStoredAuthToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function getAssetUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const apiBase = import.meta.env.VITE_API_URL || '';
  if (apiBase && url.startsWith('/')) {
    const origin = apiBase.replace(/\/api\/?$/, '');
    return `${origin}${url}`;
  }
  return url;
}

function buildResumeEndpointUrl(endpoint, resume) {
  if (!resume?.cloudinaryUrl) return '';
  const base = API_BASE_URL.replace(/\/+$/, '');
  const version = resume.updatedAt || resume.uploadedAt || resume._id || '';
  const query = version ? `?v=${encodeURIComponent(String(version))}` : '';
  return `${base}/resume/${endpoint}${query}`;
}

export function getResumeDownloadUrl(resume) {
  return buildResumeEndpointUrl('download', resume);
}

export function getResumePreviewUrl(resume) {
  return buildResumeEndpointUrl('preview', resume);
}

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const profileAPI = {
  get: () => api.get('/profile'),
  update: (formData) =>
    api.put('/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const aboutAPI = {
  get: () => api.get('/about'),
  update: (data) => api.put('/about', data),
};

export const educationAPI = {
  getAll: () => api.get('/education'),
  create: (data) => api.post('/education', data),
  update: (id, data) => api.put(`/education/${id}`, data),
  remove: (id) => api.delete(`/education/${id}`),
};

export const skillsAPI = {
  getAll: () => api.get('/skills'),
  create: (data) => api.post('/skills', data),
  update: (id, data) => api.put(`/skills/${id}`, data),
  remove: (id) => api.delete(`/skills/${id}`),
};

export const projectsAPI = {
  getAll: (params) => api.get('/projects', { params }),
  getBySlug: (slug) => api.get(`/projects/${slug}`),
  create: (formData) =>
    api.post('/projects', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    api.put(`/projects/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  remove: (id) => api.delete(`/projects/${id}`),
};

export const resumeAPI = {
  get: () => api.get('/resume'),
  upload: (formData) =>
    api.post('/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  remove: () => api.delete('/resume'),
};

export const messagesAPI = {
  send: (data) => api.post('/messages', data),
  getAll: (params) => api.get('/messages', { params }),
  markRead: (id, isRead = true) => api.patch(`/messages/${id}/read`, { isRead }),
  remove: (id) => api.delete(`/messages/${id}`),
};

export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};
