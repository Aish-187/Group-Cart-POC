package com.example.groupcart.service;

import com.example.groupcart.dto.NotificationResponse;
import java.util.List;

public interface NotificationService {
    List<NotificationResponse> getNotifications(String username);
    List<NotificationResponse> getUnreadNotifications(String username);
    long getUnreadCount(String username);
    void markAsRead(Long notificationId);
    void markAllAsRead(String username);
}
