package com.example.groupcart.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String recipientUsername;
    private String message;
    private String type; // CART_JOINED, ORDER_PLACED, DELIVERY_ASSIGNED, OUT_FOR_DELIVERY, DELIVERED
    private Long referenceId; // orderId or cartId
    private boolean read;
    private LocalDateTime createdAt;
}
