import api from '../api/axiosConfig';

export const getAllOrders = () => api.get('/api/store-manager/orders');
export const getNewOrders = () => api.get('/api/store-manager/orders/new');
export const getDeliveryPartners = () => api.get('/api/store-manager/delivery-partners');
export const assignDeliveryPartner = (data, managerUsername) =>
  api.post(`/api/store-manager/assign-delivery?managerUsername=${managerUsername}`, data);
export const markOutForDelivery = (orderId, managerUsername) =>
  api.put(`/api/store-manager/orders/${orderId}/out-for-delivery?managerUsername=${managerUsername}`);
