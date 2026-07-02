import api from '../api/axiosConfig';

export const createCart = (data) => api.post('/api/group-carts', data);
export const getCart = (cartId) => api.get(`/api/group-carts/${cartId}`);
export const getCartByShareCode = (shareCode) => api.get(`/api/group-carts/code/${shareCode}`);
export const getActiveCarts = (username) => api.get(`/api/group-carts/active/${username}`);
export const joinCart = (cartId, data) => api.post(`/api/group-carts/${cartId}/join`, data);
export const getParticipants = (cartId) => api.get(`/api/group-carts/${cartId}/participants`);
export const addItemToCart = (cartId, data) => api.post(`/api/group-carts/${cartId}/items`, data);
export const updateCartItem = (cartId, cartItemId, data) => api.put(`/api/group-carts/${cartId}/items/${cartItemId}`, data);
export const removeCartItem = (cartId, cartItemId, username) =>
  api.delete(`/api/group-carts/${cartId}/items/${cartItemId}?username=${username}`);
export const getCartSummary = (cartId) => api.get(`/api/group-carts/${cartId}/summary`);
export const scheduleDelivery = (cartId, data) => api.put(`/api/group-carts/${cartId}/schedule`, data);
export const placeOrder = (cartId, data) => api.post(`/api/group-carts/${cartId}/place-order`, data);

// Split payments
export const recordPayment = (cartId, data) => api.post(`/api/group-carts/${cartId}/payments`, data);
export const getPayments = (cartId) => api.get(`/api/group-carts/${cartId}/payments`);
export const unmarkPayment = (cartId, username) => api.delete(`/api/group-carts/${cartId}/payments/${username}`);
