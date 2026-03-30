import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// Skills
export const getSkills = (params) => api.get('/skills/browse', { params });
export const getMySkills = () => api.get('/skills/my');
export const getUserSkills = (userId) => api.get(`/skills/user/${userId}`);
export const addSkill = (data) => api.post('/skills', data);
export const deleteSkill = (id) => api.delete(`/skills/${id}`);
export const getCategories = () => api.get('/skills/categories');

// Users
export const getMe = () => api.get('/users/me');
export const updateProfile = (data) => api.put('/users/me', data);
export const getUserById = (id) => api.get(`/users/${id}`);
export const searchUsers = (keyword) => api.get('/users/search', { params: { keyword } });
export const getMatches = () => api.get('/users/matches');

// Exchanges
export const getExchanges = () => api.get('/exchanges');
export const createExchange = (data) => api.post('/exchanges', data);
export const updateExchangeStatus = (id, status) => api.put(`/exchanges/${id}/status`, { status });

// Feedback
export const getFeedback = (userId) => api.get(`/feedback/user/${userId}`);
export const submitFeedback = (data) => api.post('/feedback', data);
