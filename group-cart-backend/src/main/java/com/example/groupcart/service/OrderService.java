package com.example.groupcart.service;

import com.example.groupcart.dto.OrderResponse;
import java.util.List;

public interface OrderService {
    OrderResponse getOrderById(Long orderId);
    OrderResponse getOrderByCartId(Long cartId);
    List<OrderResponse> getOrdersByUsername(String username);
}
