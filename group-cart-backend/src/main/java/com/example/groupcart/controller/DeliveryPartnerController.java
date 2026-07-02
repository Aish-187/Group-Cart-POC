package com.example.groupcart.controller;

import com.example.groupcart.dto.OrderResponse;
import com.example.groupcart.service.DeliveryPartnerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/delivery-partner")
@RequiredArgsConstructor
@Tag(name = "Delivery Partner", description = "Delivery partner operations")
public class DeliveryPartnerController {

    private final DeliveryPartnerService deliveryPartnerService;

    @GetMapping("/orders/{username}")
    @Operation(summary = "Get all assigned orders for delivery partner")
    public ResponseEntity<List<OrderResponse>> getAssignedOrders(@PathVariable String username) {
        return ResponseEntity.ok(deliveryPartnerService.getAssignedOrders(username));
    }

    @GetMapping("/orders/{username}/active")
    @Operation(summary = "Get active deliveries")
    public ResponseEntity<List<OrderResponse>> getActiveDeliveries(@PathVariable String username) {
        return ResponseEntity.ok(deliveryPartnerService.getActiveDeliveries(username));
    }

    @PutMapping("/orders/{orderId}/delivered")
    @Operation(summary = "Mark order as delivered")
    public ResponseEntity<OrderResponse> markDelivered(
            @PathVariable Long orderId,
            @RequestParam String username) {
        return ResponseEntity.ok(deliveryPartnerService.markDelivered(orderId, username));
    }
}
