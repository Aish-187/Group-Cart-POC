package com.example.groupcart.service;

import com.example.groupcart.dto.OrderResponse;
import java.util.List;

public interface DeliveryPartnerService {
    List<OrderResponse> getAssignedOrders(String username);
    List<OrderResponse> getActiveDeliveries(String username);
    OrderResponse markDelivered(Long orderId, String username);
}
