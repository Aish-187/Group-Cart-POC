import api from '../api/axiosConfig';

export const getOrderById = (orderId) => api.get(`/api/orders/${orderId}`);
export const getOrderByCartId = (cartId) => api.get(`/api/orders/cart/${cartId}`);
export const getOrdersByUsername = (username) => api.get(`/api/orders/user/${username}`);
