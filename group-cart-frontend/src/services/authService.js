import api from '../api/axiosConfig';

export const login = (credentials) => api.post('/api/auth/login', credentials);
export const register = (payload) => api.post('/api/auth/register', payload);
