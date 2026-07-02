package com.example.groupcart.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long cartId;
    private String orderedBy;
    private Double totalAmount;
    private LocalDate deliveryDate;
    private LocalTime deliveryTime;

    @Enumerated(EnumType.STRING)
    private OrderStatus orderStatus;

    private Long deliveryPartnerId;
    private String deliveryPartnerName;
    private String estimatedDeliveryTime;
    private LocalDateTime createdAt;
}
