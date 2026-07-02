import api from '../api/axiosConfig';

export const getAllItems = () => api.get('/api/items');
export const getItemById = (id) => api.get(`/api/items/${id}`);
