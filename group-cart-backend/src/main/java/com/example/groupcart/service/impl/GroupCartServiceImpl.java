package com.example.groupcart.service.impl;

import com.example.groupcart.dto.*;
import com.example.groupcart.entity.*;
import com.example.groupcart.exception.BusinessException;
import com.example.groupcart.exception.ResourceNotFoundException;
import com.example.groupcart.repository.*;
import com.example.groupcart.service.GroupCartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GroupCartServiceImpl implements GroupCartService {

    private final GroupCartRepository groupCartRepository;
    private final CartParticipantRepository cartParticipantRepository;
    private final GroupCartItemRepository groupCartItemRepository;
    private final RetailItemRepository retailItemRepository;
    private final UserRepository userRepository;
    private final GroupOrderRepository groupOrderRepository;
    private final NotificationRepository notificationRepository;
    private final CartPaymentRepository cartPaymentRepository;

    // Delivery window (inclusive start, inclusive end)
    private static final LocalTime DELIVERY_WINDOW_START = LocalTime.of(8, 0);
    private static final LocalTime DELIVERY_WINDOW_END   = LocalTime.of(21, 0);
    private static final long MIN_LEAD_MINUTES = 60;

    @Override
    @Transactional
    public GroupCartResponse createCart(CreateCartRequest request) {
        String shareCode = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        
        GroupCart cart = GroupCart.builder()
                .cartName(request.getCartName())
                .createdBy(request.getUsername())
                .shareCode(shareCode)
                .status(CartStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .build();
        cart = groupCartRepository.save(cart);

        // Creator auto-joins the cart
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + request.getUsername()));

        CartParticipant participant = CartParticipant.builder()
                .cartId(cart.getId())
                .userId(user.getId())
                .username(user.getUsername())
                .joinedAt(LocalDateTime.now())
                .build();
        cartParticipantRepository.save(participant);

        return toCartResponse(cart);
    }

    @Override
    public GroupCartResponse getCart(Long cartId) {
        GroupCart cart = findCart(cartId);
        return toCartResponse(cart);
    }

    @Override
    public GroupCartResponse getCartByShareCode(String shareCode) {
        GroupCart cart = groupCartRepository.findByShareCode(shareCode)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found with code: " + shareCode));
        return toCartResponse(cart);
    }

    @Override
    public List<GroupCartResponse> getActiveCartsByUser(String username) {
        // Find all carts where user is a participant
        List<CartParticipant> participations = cartParticipantRepository.findByUsername(username);
        return participations.stream()
                .map(p -> groupCartRepository.findById(p.getCartId()).orElse(null))
                .filter(cart -> cart != null && cart.getStatus() == CartStatus.ACTIVE)
                .map(this::toCartResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CartParticipant joinCart(Long cartId, JoinCartRequest request) {
        GroupCart cart = findCart(cartId);
        if (cart.getStatus() != CartStatus.ACTIVE) {
            throw new BusinessException("Cart is not active. Cannot join.");
        }

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + request.getUsername()));

        if (cartParticipantRepository.existsByCartIdAndUserId(cartId, user.getId())) {
            throw new BusinessException("User is already a participant in this cart.");
        }

        CartParticipant participant = CartParticipant.builder()
                .cartId(cartId)
                .userId(user.getId())
                .username(user.getUsername())
                .joinedAt(LocalDateTime.now())
                .build();
        participant = cartParticipantRepository.save(participant);

        // Notify cart creator that someone joined
        Notification notification = Notification.builder()
                .recipientUsername(cart.getCreatedBy())
                .message(user.getFullName() + " joined your cart \"" + cart.getCartName() + "\"")
                .type("CART_JOINED")
                .referenceId(cartId)
                .read(false)
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);

        return participant;
    }

    @Override
    public List<CartParticipant> getParticipants(Long cartId) {
        findCart(cartId);
        return cartParticipantRepository.findByCartId(cartId);
    }

    @Override
    @Transactional
    public CartItemResponse addItem(Long cartId, AddCartItemRequest request) {
        GroupCart cart = findCart(cartId);
        if (cart.getStatus() != CartStatus.ACTIVE) {
            throw new BusinessException("Cart is not active.");
        }

        User user = userRepository.findByUsername(request.getAddedBy())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + request.getAddedBy()));

        if (!cartParticipantRepository.existsByCartIdAndUserId(cartId, user.getId())) {
            throw new BusinessException("User is not a participant of this cart.");
        }

        RetailItem item = retailItemRepository.findById(request.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + request.getItemId()));

        if (request.getQuantity() > item.getAvailableQuantity()) {
            throw new BusinessException("Requested quantity exceeds available stock of " + item.getAvailableQuantity());
        }

        // Check if same user already added same item - update quantity
        var existing = groupCartItemRepository.findByCartIdAndItemIdAndAddedBy(cartId, request.getItemId(), request.getAddedBy());
        GroupCartItem cartItem;
        if (existing.isPresent()) {
            cartItem = existing.get();
            int newQty = cartItem.getQuantity() + request.getQuantity();
            if (newQty > item.getAvailableQuantity()) {
                throw new BusinessException("Total quantity would exceed available stock of " + item.getAvailableQuantity());
            }
            cartItem.setQuantity(newQty);
        } else {
            cartItem = GroupCartItem.builder()
                    .cartId(cartId)
                    .itemId(item.getId())
                    .itemName(item.getItemName())
                    .category(item.getCategory())
                    .quantity(request.getQuantity())
                    .price(item.getPrice())
                    .addedBy(request.getAddedBy())
                    .build();
        }
        cartItem = groupCartItemRepository.save(cartItem);
        return toCartItemResponse(cartItem);
    }

    @Override
    @Transactional
    public CartItemResponse updateItem(Long cartId, Long cartItemId, UpdateCartItemRequest request) {
        findCart(cartId);
        GroupCartItem cartItem = groupCartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found with id: " + cartItemId));

        if (!cartItem.getCartId().equals(cartId)) {
            throw new BusinessException("Cart item does not belong to this cart.");
        }

        GroupCart cart = findCart(cartId);
        if (cart.getStatus() != CartStatus.ACTIVE) {
            throw new BusinessException("Cart is not active.");
        }

        RetailItem item = retailItemRepository.findById(cartItem.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));

        if (request.getQuantity() > item.getAvailableQuantity()) {
            throw new BusinessException("Quantity exceeds available stock of " + item.getAvailableQuantity());
        }

        cartItem.setQuantity(request.getQuantity());
        cartItem = groupCartItemRepository.save(cartItem);
        return toCartItemResponse(cartItem);
    }

    @Override
    @Transactional
    public void removeItem(Long cartId, Long cartItemId, String username) {
        GroupCart cart = findCart(cartId);
        if (cart.getStatus() != CartStatus.ACTIVE) {
            throw new BusinessException("Cart is not active.");
        }

        GroupCartItem cartItem = groupCartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found with id: " + cartItemId));

        if (!cartItem.getCartId().equals(cartId)) {
            throw new BusinessException("Cart item does not belong to this cart.");
        }

        if (!cartItem.getAddedBy().equals(username) && !cart.getCreatedBy().equals(username)) {
            throw new BusinessException("You can only remove your own items.");
        }

        groupCartItemRepository.delete(cartItem);
    }

    @Override
    public CartSummaryResponse getCartSummary(Long cartId) {
        GroupCart cart = findCart(cartId);
        List<GroupCartItem> items = groupCartItemRepository.findByCartId(cartId);
        List<CartParticipant> participants = cartParticipantRepository.findByCartId(cartId);
        List<CartPayment> paymentEntities = cartPaymentRepository.findByCartId(cartId);

        double total = items.stream()
                .mapToDouble(i -> i.getPrice() * i.getQuantity())
                .sum();

        // Per-user split: each participant present in the map; default 0
        Map<String, Double> split = new LinkedHashMap<>();
        for (CartParticipant p : participants) split.put(p.getUsername(), 0.0);
        for (GroupCartItem i : items) {
            split.merge(i.getAddedBy(), i.getPrice() * i.getQuantity(), Double::sum);
        }

        List<PaymentResponse> payments = paymentEntities.stream()
                .map(this::toPaymentResponse)
                .collect(Collectors.toList());

        boolean allPaid = !participants.isEmpty() && participants.stream().allMatch(p ->
                paymentEntities.stream().anyMatch(pay ->
                        pay.getUsername().equals(p.getUsername())
                                && pay.getStatus() == PaymentStatus.PAID));

        return CartSummaryResponse.builder()
                .cartId(cart.getId())
                .cartName(cart.getCartName())
                .createdBy(cart.getCreatedBy())
                .status(cart.getStatus().name())
                .deliveryDate(cart.getDeliveryDate())
                .deliveryTime(cart.getDeliveryTime())
                .items(items.stream().map(this::toCartItemResponse).collect(Collectors.toList()))
                .participants(participants.stream().map(CartParticipant::getUsername).collect(Collectors.toList()))
                .totalAmount(total)
                .splitByUser(split)
                .payments(payments)
                .allPaid(allPaid)
                .build();
    }

    @Override
    @Transactional
    public GroupCartResponse scheduleDelivery(Long cartId, ScheduleDeliveryRequest request) {
        GroupCart cart = findCart(cartId);
        if (cart.getStatus() != CartStatus.ACTIVE) {
            throw new BusinessException("Cart is not active.");
        }
        validateDeliverySlot(request.getDeliveryDate(), request.getDeliveryTime());
        cart.setDeliveryDate(request.getDeliveryDate());
        cart.setDeliveryTime(request.getDeliveryTime());
        cart = groupCartRepository.save(cart);
        return toCartResponse(cart);
    }

    private void validateDeliverySlot(LocalDate date, LocalTime time) {
        if (date == null || time == null) {
            throw new BusinessException("Delivery date and time are required.");
        }
        if (time.isBefore(DELIVERY_WINDOW_START) || time.isAfter(DELIVERY_WINDOW_END)) {
            throw new BusinessException("Delivery time must be between "
                    + DELIVERY_WINDOW_START + " and " + DELIVERY_WINDOW_END + ".");
        }
        LocalDateTime slot = LocalDateTime.of(date, time);
        LocalDateTime earliest = LocalDateTime.now().plusMinutes(MIN_LEAD_MINUTES);
        if (slot.isBefore(earliest)) {
            throw new BusinessException("Delivery must be scheduled at least "
                    + MIN_LEAD_MINUTES + " minutes from now.");
        }
    }

    @Override
    @Transactional
    public OrderResponse placeOrder(Long cartId, PlaceOrderRequest request) {
        GroupCart cart = findCart(cartId);

        if (cart.getStatus() != CartStatus.ACTIVE) {
            throw new BusinessException("Cart is not active.");
        }
        if (!cart.getCreatedBy().equals(request.getUsername())) {
            throw new BusinessException("Only the cart creator can place an order.");
        }

        List<GroupCartItem> items = groupCartItemRepository.findByCartId(cartId);
        if (items.isEmpty()) {
            throw new BusinessException("Cart has no items. Please add items before placing order.");
        }

        if (cart.getDeliveryDate() == null || cart.getDeliveryTime() == null) {
            throw new BusinessException("Please schedule delivery date and time before placing order.");
        }

        // All participants must have completed their split payment
        List<CartParticipant> participants = cartParticipantRepository.findByCartId(cartId);
        List<CartPayment> payments = cartPaymentRepository.findByCartId(cartId);
        List<String> unpaid = participants.stream()
                .map(CartParticipant::getUsername)
                .filter(u -> payments.stream().noneMatch(p -> p.getUsername().equals(u)
                        && p.getStatus() == PaymentStatus.PAID))
                .collect(Collectors.toList());
        if (!unpaid.isEmpty()) {
            throw new BusinessException("All participants must complete payment first. Pending: " + unpaid);
        }

        double total = items.stream()
                .mapToDouble(i -> i.getPrice() * i.getQuantity())
                .sum();

        GroupOrder order = GroupOrder.builder()
                .cartId(cartId)
                .orderedBy(request.getUsername())
                .totalAmount(total)
                .deliveryDate(cart.getDeliveryDate())
                .deliveryTime(cart.getDeliveryTime())
                .orderStatus(OrderStatus.ORDER_PLACED)
                .createdAt(LocalDateTime.now())
                .build();
        order = groupOrderRepository.save(order);

        cart.setStatus(CartStatus.ORDER_PLACED);
        groupCartRepository.save(cart);

        // Notify all store managers about new order
        List<User> storeManagers = userRepository.findByRole(UserRole.STORE_MANAGER);
        for (User manager : storeManagers) {
            Notification notification = Notification.builder()
                    .recipientUsername(manager.getUsername())
                    .message("New order #" + order.getId() + " placed by " + request.getUsername() + " (₹" + String.format("%.2f", total) + ")")
                    .type("ORDER_PLACED")
                    .referenceId(order.getId())
                    .read(false)
                    .createdAt(LocalDateTime.now())
                    .build();
            notificationRepository.save(notification);
        }

        // Notify all cart participants (reuse participants list fetched for payment check)
        for (CartParticipant p : participants) {
            if (!p.getUsername().equals(request.getUsername())) {
                Notification notification = Notification.builder()
                        .recipientUsername(p.getUsername())
                        .message("Order placed for cart \"" + cart.getCartName() + "\" by " + request.getUsername())
                        .type("ORDER_PLACED")
                        .referenceId(order.getId())
                        .read(false)
                        .createdAt(LocalDateTime.now())
                        .build();
                notificationRepository.save(notification);
            }
        }

        return toOrderResponse(order, items);
    }

    private GroupCart findCart(Long cartId) {
        return groupCartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Group cart not found with id: " + cartId));
    }

    private GroupCartResponse toCartResponse(GroupCart cart) {
        return GroupCartResponse.builder()
                .id(cart.getId())
                .cartName(cart.getCartName())
                .createdBy(cart.getCreatedBy())
                .shareCode(cart.getShareCode())
                .status(cart.getStatus().name())
                .createdAt(cart.getCreatedAt())
                .deliveryDate(cart.getDeliveryDate())
                .deliveryTime(cart.getDeliveryTime())
                .build();
    }

    private CartItemResponse toCartItemResponse(GroupCartItem item) {
        return CartItemResponse.builder()
                .id(item.getId())
                .cartId(item.getCartId())
                .itemId(item.getItemId())
                .itemName(item.getItemName())
                .category(item.getCategory())
                .quantity(item.getQuantity())
                .price(item.getPrice())
                .subtotal(item.getPrice() * item.getQuantity())
                .addedBy(item.getAddedBy())
                .build();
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
                .items(items.stream().map(this::toCartItemResponse).collect(Collectors.toList()))
                .build();
    }

    // ── Split payments ────────────────────────────────────────────────
    @Override
    @Transactional
    public PaymentResponse recordPayment(Long cartId, RecordPaymentRequest request) {
        GroupCart cart = findCart(cartId);
        if (cart.getStatus() != CartStatus.ACTIVE) {
            throw new BusinessException("Cart is not active.");
        }
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + request.getUsername()));
        if (!cartParticipantRepository.existsByCartIdAndUserId(cartId, user.getId())) {
            throw new BusinessException("Only cart participants can pay.");
        }

        CartPayment payment = cartPaymentRepository.findByCartIdAndUsername(cartId, request.getUsername())
                .orElseGet(() -> CartPayment.builder()
                        .cartId(cartId)
                        .username(request.getUsername())
                        .build());

        payment.setAmount(request.getAmount());
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setStatus(PaymentStatus.PAID);
        payment.setReference(request.getReference() != null
                ? request.getReference()
                : "TXN" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());
        payment.setPaidAt(LocalDateTime.now());

        return toPaymentResponse(cartPaymentRepository.save(payment));
    }

    @Override
    @Transactional
    public void unmarkPayment(Long cartId, String username) {
        GroupCart cart = findCart(cartId);
        if (cart.getStatus() != CartStatus.ACTIVE) {
            throw new BusinessException("Cart is not active.");
        }
        cartPaymentRepository.findByCartIdAndUsername(cartId, username)
                .ifPresent(cartPaymentRepository::delete);
    }

    @Override
    public List<PaymentResponse> getPayments(Long cartId) {
        findCart(cartId);
        return cartPaymentRepository.findByCartId(cartId).stream()
                .map(this::toPaymentResponse)
                .collect(Collectors.toList());
    }

    private PaymentResponse toPaymentResponse(CartPayment p) {
        return PaymentResponse.builder()
                .id(p.getId())
                .cartId(p.getCartId())
                .username(p.getUsername())
                .amount(p.getAmount())
                .paymentMethod(p.getPaymentMethod() != null ? p.getPaymentMethod().name() : null)
                .status(p.getStatus() != null ? p.getStatus().name() : null)
                .reference(p.getReference())
                .paidAt(p.getPaidAt())
                .build();
    }
}
