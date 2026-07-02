import api from '../api/axiosConfig';

export const getAssignedOrders = (username) => api.get(`/api/delivery-partner/orders/${username}`);
export const getActiveDeliveries = (username) => api.get(`/api/delivery-partner/orders/${username}/active`);
export const markDelivered = (orderId, username) =>
  api.put(`/api/delivery-partner/orders/${orderId}/delivered?username=${username}`);
