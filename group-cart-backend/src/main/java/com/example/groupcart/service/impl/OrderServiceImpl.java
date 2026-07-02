package com.example.groupcart.service.impl;

import com.example.groupcart.dto.CartItemResponse;
import com.example.groupcart.dto.OrderResponse;
import com.example.groupcart.entity.GroupCartItem;
import com.example.groupcart.entity.GroupOrder;
import com.example.groupcart.exception.ResourceNotFoundException;
import com.example.groupcart.repository.CartParticipantRepository;
import com.example.groupcart.repository.GroupCartItemRepository;
import com.example.groupcart.repository.GroupOrderRepository;
import com.example.groupcart.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final GroupOrderRepository groupOrderRepository;
    private final GroupCartItemRepository groupCartItemRepository;
    private final CartParticipantRepository cartParticipantRepository;

    @Override
    public OrderResponse getOrderById(Long orderId) {
        GroupOrder order = groupOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        List<GroupCartItem> items = groupCartItemRepository.findByCartId(order.getCartId());
        return toOrderResponse(order, items);
    }

    @Override
    public OrderResponse getOrderByCartId(Long cartId) {
        GroupOrder order = groupOrderRepository.findByCartId(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found for cart id: " + cartId));
        List<GroupCartItem> items = groupCartItemRepository.findByCartId(cartId);
        return toOrderResponse(order, items);
    }

    @Override
    public List<OrderResponse> getOrdersByUsername(String username) {
        List<Long> cartIds = cartParticipantRepository.findByUsername(username)
                .stream().map(p -> p.getCartId()).collect(Collectors.toList());
        if (cartIds.isEmpty()) return List.of();
        return groupOrderRepository.findByCartIdIn(cartIds).stream()
                .map(order -> {
                    List<GroupCartItem> items = groupCartItemRepository.findByCartId(order.getCartId());
                    return toOrderResponse(order, items);
                })
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .collect(Collectors.toList());
    }

    private OrderResponse toOrderResponse(GroupOrder order, List<GroupCartItem> items) {
        return OrderResponse.builder()
                .orderId(order.getId())
                .cartId(order.getCartId())
                .orderedBy(order.getOrderedBy())
                .totalAmount(order.getTotalAmount())
                .deliveryDate(order.getDeliveryDate())
                .deliveryTime(order.getDeliveryTime())
                .orderStatus(order.getOrderStatus().name())
                .deliveryPartnerName(order.getDeliveryPartnerName())
                .estimatedDeliveryTime(order.getEstimatedDeliveryTime())
                .createdAt(order.getCreatedAt())
                .items(items.stream().map(item -> CartItemResponse.builder()
                        .id(item.getId())
                        .cartId(item.getCartId())
                        .itemId(item.getItemId())
                        .itemName(item.getItemName())
                        .category(item.getCategory())
                        .quantity(item.getQuantity())
                        .price(item.getPrice())
                        .subtotal(item.getPrice() * item.getQuantity())
                        .addedBy(item.getAddedBy())
                        .build()).collect(Collectors.toList()))
                .build();
    }
}
