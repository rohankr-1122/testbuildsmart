import api from "./client";

export const notificationsApi = {
  getAll: async () => (await api.get("/notifications")).data,
  getByUser: async (userId) => (await api.get(`/notifications/user/${userId}`)).data,
  getUnreadCount: async (userId) => (await api.get(`/notifications/unread-count/${userId}`)).data,
  markRead: async (notificationId) => (await api.patch(`/notifications/${notificationId}/read`)).data,
  markAllRead: async (userId) => (await api.patch(`/notifications/mark-all-read/${userId}`)).data
};

