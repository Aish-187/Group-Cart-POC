package com.example.groupcart.service.impl;

import com.example.groupcart.dto.*;
import com.example.groupcart.entity.*;
import com.example.groupcart.exception.BusinessException;
import com.example.groupcart.exception.ResourceNotFoundException;
import com.example.groupcart.repository.*;
import com.example.groupcart.service.StoreManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StoreManagerServiceImpl implements StoreManagerService {

    private final GroupOrderRepository groupOrderRepository;
    private final GroupCartItemRepository groupCartItemRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final CartParticipantRepository cartParticipantRepository;

    @Override
    public List<OrderResponse> getAllOrders() {
        return groupOrderRepository.findAll().stream()
                .map(order -> {
                    List<GroupCartItem> items = groupCartItemRepository.findByCartId(order.getCartId());
                    return toOrderResponse(order, items);
                })
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderResponse> getNewOrders() {
        return groupOrderRepository.findByOrderStatus(OrderStatus.ORDER_PLACED).stream()
                .map(order -> {
                    List<GroupCartItem> items = groupCartItemRepository.findByCartId(order.getCartId());
                    return toOrderResponse(order, items);
                })
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .collect(Collectors.toList());
    }

    @Override
    public List<DeliveryPartnerResponse> getAvailableDeliveryPartners() {
        return userRepository.findByRole(UserRole.DELIVERY_PARTNER).stream()
                .map(user -> DeliveryPartnerResponse.builder()
                        .id(user.getId())
                        .username(user.getUsername())
                        .fullName(user.getFullName())
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public OrderResponse assignDeliveryPartner(AssignDeliveryPartnerRequest request, String managerUsername) {
        GroupOrder order = groupOrderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (order.getOrderStatus() != OrderStatus.ORDER_PLACED) {
            throw new BusinessException("Can only assign delivery partner to newly placed orders");
        }

        User deliveryPartner = userRepository.findById(request.getDeliveryPartnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Delivery partner not found"));

        if (deliveryPartner.getRole() != UserRole.DELIVERY_PARTNER) {
            throw new BusinessException("Selected user is not a delivery partner");
        }

        order.setOrderStatus(OrderStatus.DELIVERY_PARTNER_ASSIGNED);
        order.setDeliveryPartnerId(deliveryPartner.getId());
        order.setDeliveryPartnerName(deliveryPartner.getFullName());
        order.setEstimatedDeliveryTime(request.getEstimatedDeliveryTime());
        order = groupOrderRepository.save(order);

        // Notify delivery partner
        Notification dpNotification = Notification.builder()
                .recipientUsername(deliveryPartner.getUsername())
                .message("New delivery assigned: Order #" + order.getId() + " - ₹" + String.format("%.2f", order.getTotalAmount()))
                .type("DELIVERY_ASSIGNED")
                .referenceId(order.getId())
                .read(false)
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(dpNotification);

        // Notify order participants about status update
        notifyOrderParticipants(order, "Delivery partner assigned for your order #" + order.getId() + ". " + deliveryPartner.getFullName() + " will deliver by " + (request.getEstimatedDeliveryTime() != null ? request.getEstimatedDeliveryTime() : "scheduled time"), "DELIVERY_PARTNER_ASSIGNED");

        List<GroupCartItem> items = groupCartItemRepository.findByCartId(order.getCartId());
        return toOrderResponse(order, items);
    }

    @Override
    @Transactional
    public OrderResponse markOutForDelivery(Long orderId, String managerUsername) {
        GroupOrder order = groupOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (order.getOrderStatus() != OrderStatus.DELIVERY_PARTNER_ASSIGNED) {
            throw new BusinessException("Order must have a delivery partner assigned first");
        }

        order.setOrderStatus(OrderStatus.OUT_FOR_DELIVERY);
        order = groupOrderRepository.save(order);

        // Notify participants
        notifyOrderParticipants(order, "Your order #" + order.getId() + " is out for delivery! " + order.getDeliveryPartnerName() + " is on the way.", "OUT_FOR_DELIVERY");

        // Notify delivery partner
        Notification dpNotification = Notification.builder()
                .recipientUsername(userRepository.findById(order.getDeliveryPartnerId()).map(User::getUsername).orElse(""))
                .message("Order #" + order.getId() + " is marked out for delivery. Please proceed.")
                .type("OUT_FOR_DELIVERY")
                .referenceId(order.getId())
                .read(false)
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(dpNotification);

        List<GroupCartItem> items = groupCartItemRepository.findByCartId(order.getCartId());
        return toOrderResponse(order, items);
    }

    private void notifyOrderParticipants(GroupOrder order, String message, String type) {
        List<CartParticipant> participants = cartParticipantRepository.findByCartId(order.getCartId());
        for (CartParticipant p : participants) {
            Notification notification = Notification.builder()
                    .recipientUsername(p.getUsername())
                    .message(message)
                    .type(type)
                    .referenceId(order.getId())
                    .read(false)
                    .createdAt(LocalDateTime.now())
                    .build();
            notificationRepository.save(notification);
        }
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
