package com.example.groupcart.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignDeliveryPartnerRequest {
    @NotNull(message = "Order ID is required")
    private Long orderId;

    @NotNull(message = "Delivery partner ID is required")
    private Long deliveryPartnerId;

    private String estimatedDeliveryTime;
}
