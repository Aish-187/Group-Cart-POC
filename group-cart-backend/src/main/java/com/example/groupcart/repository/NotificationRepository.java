package com.example.groupcart.repository;

import com.example.groupcart.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientUsernameOrderByCreatedAtDesc(String username);
    List<Notification> findByRecipientUsernameAndReadFalseOrderByCreatedAtDesc(String username);
    long countByRecipientUsernameAndReadFalse(String username);
}
