package com.example.groupcart.service;

import com.example.groupcart.dto.*;
import com.example.groupcart.entity.CartParticipant;
import java.util.List;

public interface GroupCartService {
    GroupCartResponse createCart(CreateCartRequest request);
    GroupCartResponse getCart(Long cartId);
    GroupCartResponse getCartByShareCode(String shareCode);
    List<GroupCartResponse> getActiveCartsByUser(String username);
    CartParticipant joinCart(Long cartId, JoinCartRequest request);
    List<CartParticipant> getParticipants(Long cartId);
    CartItemResponse addItem(Long cartId, AddCartItemRequest request);
    CartItemResponse updateItem(Long cartId, Long cartItemId, UpdateCartItemRequest request);
    void removeItem(Long cartId, Long cartItemId, String username);
    CartSummaryResponse getCartSummary(Long cartId);
    GroupCartResponse scheduleDelivery(Long cartId, ScheduleDeliveryRequest request);
    OrderResponse placeOrder(Long cartId, PlaceOrderRequest request);

    // ── Split payments ───────────────────────────────────────────────
    PaymentResponse recordPayment(Long cartId, RecordPaymentRequest request);
    void unmarkPayment(Long cartId, String username);
    List<PaymentResponse> getPayments(Long cartId);
}
