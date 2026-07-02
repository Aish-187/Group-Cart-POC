import api from '../api/axiosConfig';

export const getNotifications = (username) => api.get(`/api/notifications/${username}`);
export const getUnreadNotifications = (username) => api.get(`/api/notifications/${username}/unread`);
export const getUnreadCount = (username) => api.get(`/api/notifications/${username}/unread-count`);
export const markAsRead = (notificationId) => api.put(`/api/notifications/${notificationId}/read`);
export const markAllAsRead = (username) => api.put(`/api/notifications/${username}/read-all`);
