package com.example.groupcart.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {
    private Long orderId;
    private Long cartId;
    private String orderedBy;
    private Double totalAmount;
    private LocalDate deliveryDate;
    private LocalTime deliveryTime;
    private String orderStatus;
    private String deliveryPartnerName;
    private String estimatedDeliveryTime;
    private LocalDateTime createdAt;
    private List<CartItemResponse> items;
}
