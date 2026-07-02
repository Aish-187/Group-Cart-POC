package com.example.groupcart.controller;

import com.example.groupcart.dto.*;
import com.example.groupcart.entity.CartParticipant;
import com.example.groupcart.service.GroupCartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/group-carts")
@RequiredArgsConstructor
@Tag(name = "Group Cart", description = "Group cart management")
public class GroupCartController {

    private final GroupCartService groupCartService;

    @PostMapping
    @Operation(summary = "Create a new group cart")
    public ResponseEntity<GroupCartResponse> createCart(@Valid @RequestBody CreateCartRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(groupCartService.createCart(request));
    }

    @GetMapping("/{cartId}")
    @Operation(summary = "Get group cart by ID")
    public ResponseEntity<GroupCartResponse> getCart(@PathVariable Long cartId) {
        return ResponseEntity.ok(groupCartService.getCart(cartId));
    }

    @GetMapping("/code/{shareCode}")
    @Operation(summary = "Get group cart by share code")
    public ResponseEntity<GroupCartResponse> getCartByShareCode(@PathVariable String shareCode) {
        return ResponseEntity.ok(groupCartService.getCartByShareCode(shareCode));
    }

    @GetMapping("/active/{username}")
    @Operation(summary = "Get active carts for a user")
    public ResponseEntity<List<GroupCartResponse>> getActiveCarts(@PathVariable String username) {
        return ResponseEntity.ok(groupCartService.getActiveCartsByUser(username));
    }

    @PostMapping("/{cartId}/join")
    @Operation(summary = "Join a group cart")
    public ResponseEntity<CartParticipant> joinCart(@PathVariable Long cartId,
                                                     @Valid @RequestBody JoinCartRequest request) {
        return ResponseEntity.ok(groupCartService.joinCart(cartId, request));
    }

    @GetMapping("/{cartId}/participants")
    @Operation(summary = "Get all participants of a group cart")
    public ResponseEntity<List<CartParticipant>> getParticipants(@PathVariable Long cartId) {
        return ResponseEntity.ok(groupCartService.getParticipants(cartId));
    }

    @PostMapping("/{cartId}/items")
    @Operation(summary = "Add item to group cart")
    public ResponseEntity<CartItemResponse> addItem(@PathVariable Long cartId,
                                                     @Valid @RequestBody AddCartItemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(groupCartService.addItem(cartId, request));
    }

    @PutMapping("/{cartId}/items/{cartItemId}")
    @Operation(summary = "Update cart item quantity")
    public ResponseEntity<CartItemResponse> updateItem(@PathVariable Long cartId,
                                                        @PathVariable Long cartItemId,
                                                        @Valid @RequestBody UpdateCartItemRequest request) {
        return ResponseEntity.ok(groupCartService.updateItem(cartId, cartItemId, request));
    }

    @DeleteMapping("/{cartId}/items/{cartItemId}")
    @Operation(summary = "Remove item from cart")
    public ResponseEntity<Void> removeItem(@PathVariable Long cartId,
                                            @PathVariable Long cartItemId,
                                            @RequestParam String username) {
        groupCartService.removeItem(cartId, cartItemId, username);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{cartId}/summary")
    @Operation(summary = "Get cart summary with all items and total")
    public ResponseEntity<CartSummaryResponse> getCartSummary(@PathVariable Long cartId) {
        return ResponseEntity.ok(groupCartService.getCartSummary(cartId));
    }

    @PutMapping("/{cartId}/schedule")
    @Operation(summary = "Schedule delivery for group cart")
    public ResponseEntity<GroupCartResponse> scheduleDelivery(@PathVariable Long cartId,
                                                               @Valid @RequestBody ScheduleDeliveryRequest request) {
        return ResponseEntity.ok(groupCartService.scheduleDelivery(cartId, request));
    }

    @PostMapping("/{cartId}/place-order")
    @Operation(summary = "Place final group order")
    public ResponseEntity<OrderResponse> placeOrder(@PathVariable Long cartId,
                                                     @Valid @RequestBody PlaceOrderRequest request) {
        return ResponseEntity.ok(groupCartService.placeOrder(cartId, request));
    }

    // ── Split payments ────────────────────────────────────────────────
    @PostMapping("/{cartId}/payments")
    @Operation(summary = "Record a participant's payment for their split")
    public ResponseEntity<PaymentResponse> recordPayment(@PathVariable Long cartId,
                                                          @Valid @RequestBody RecordPaymentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(groupCartService.recordPayment(cartId, request));
    }

    @GetMapping("/{cartId}/payments")
    @Operation(summary = "List all payments for a cart")
    public ResponseEntity<List<PaymentResponse>> getPayments(@PathVariable Long cartId) {
        return ResponseEntity.ok(groupCartService.getPayments(cartId));
    }

    @DeleteMapping("/{cartId}/payments/{username}")
    @Operation(summary = "Unmark a participant's payment")
    public ResponseEntity<Void> unmarkPayment(@PathVariable Long cartId,
                                               @PathVariable String username) {
        groupCartService.unmarkPayment(cartId, username);
        return ResponseEntity.noContent().build();
    }
}
