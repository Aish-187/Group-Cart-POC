package com.example.groupcart.controller;

import com.example.groupcart.dto.OrderResponse;
import com.example.groupcart.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Tag(name = "Orders", description = "Order management")
public class OrderController {

    private final OrderService orderService;

    @GetMapping("/{orderId}")
    @Operation(summary = "Get order by ID")
    public ResponseEntity<OrderResponse> getOrderById(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getOrderById(orderId));
    }

    @GetMapping("/cart/{cartId}")
    @Operation(summary = "Get order by cart ID")
    public ResponseEntity<OrderResponse> getOrderByCartId(@PathVariable Long cartId) {
        return ResponseEntity.ok(orderService.getOrderByCartId(cartId));
    }

    @GetMapping("/user/{username}")
    @Operation(summary = "Get all orders for a user (participant in any of their carts)")
    public ResponseEntity<List<OrderResponse>> getOrdersByUsername(@PathVariable String username) {
        return ResponseEntity.ok(orderService.getOrdersByUsername(username));
    }
}
