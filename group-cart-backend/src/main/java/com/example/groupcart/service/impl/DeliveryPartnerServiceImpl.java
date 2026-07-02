package com.example.groupcart.service.impl;

import com.example.groupcart.dto.CartItemResponse;
import com.example.groupcart.dto.OrderResponse;
import com.example.groupcart.entity.*;
import com.example.groupcart.exception.BusinessException;
import com.example.groupcart.exception.ResourceNotFoundException;
import com.example.groupcart.repository.*;
import com.example.groupcart.service.DeliveryPartnerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DeliveryPartnerServiceImpl implements DeliveryPartnerService {

    private final GroupOrderRepository groupOrderRepository;
    private final GroupCartItemRepository groupCartItemRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final CartParticipantRepository cartParticipantRepository;

    @Override
    public List<OrderResponse> getAssignedOrders(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return groupOrderRepository.findByDeliveryPartnerId(user.getId()).stream()
                .map(order -> {
                    List<GroupCartItem> items = groupCartItemRepository.findByCartId(order.getCartId());
                    return toOrderResponse(order, items);
                })
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderResponse> getActiveDeliveries(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return groupOrderRepository.findByDeliveryPartnerIdAndOrderStatus(user.getId(), OrderStatus.OUT_FOR_DELIVERY).stream()
                .map(order -> {
                    List<GroupCartItem> items = groupCartItemRepository.findByCartId(order.getCartId());
                    return toOrderResponse(order, items);
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public OrderResponse markDelivered(Long orderId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        GroupOrder order = groupOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getDeliveryPartnerId().equals(user.getId())) {
            throw new BusinessException("This order is not assigned to you");
        }

        if (order.getOrderStatus() != OrderStatus.OUT_FOR_DELIVERY) {
            throw new BusinessException("Order must be out for delivery to mark as delivered");
        }

        order.setOrderStatus(OrderStatus.DELIVERED);
        order = groupOrderRepository.save(order);

        // Notify store managers
        List<User> storeManagers = userRepository.findByRole(UserRole.STORE_MANAGER);
        for (User manager : storeManagers) {
            Notification notification = Notification.builder()
                    .recipientUsername(manager.getUsername())
                    .message("Order #" + order.getId() + " delivered successfully by " + user.getFullName())
                    .type("DELIVERED")
                    .referenceId(order.getId())
                    .read(false)
                    .createdAt(LocalDateTime.now())
                    .build();
            notificationRepository.save(notification);
        }

        // Notify all order participants
        List<CartParticipant> participants = cartParticipantRepository.findByCartId(order.getCartId());
        for (CartParticipant p : participants) {
            Notification notification = Notification.builder()
                    .recipientUsername(p.getUsername())
                    .message("Your order #" + order.getId() + " has been delivered! Thank you for shopping with us.")
                    .type("DELIVERED")
                    .referenceId(order.getId())
                    .read(false)
                    .createdAt(LocalDateTime.now())
                    .build();
            notificationRepository.save(notification);
        }

        List<GroupCartItem> items = groupCartItemRepository.findByCartId(order.getCartId());
        return toOrderResponse(order, items);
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
