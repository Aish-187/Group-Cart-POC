package com.example.groupcart.controller;

import com.example.groupcart.dto.AssignDeliveryPartnerRequest;
import com.example.groupcart.dto.DeliveryPartnerResponse;
import com.example.groupcart.dto.OrderResponse;
import com.example.groupcart.service.StoreManagerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/store-manager")
@RequiredArgsConstructor
@Tag(name = "Store Manager", description = "Store manager operations")
public class StoreManagerController {

    private final StoreManagerService storeManagerService;

    @GetMapping("/orders")
    @Operation(summary = "Get all orders")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        return ResponseEntity.ok(storeManagerService.getAllOrders());
    }

    @GetMapping("/orders/new")
    @Operation(summary = "Get new orders pending assignment")
    public ResponseEntity<List<OrderResponse>> getNewOrders() {
        return ResponseEntity.ok(storeManagerService.getNewOrders());
    }

    @GetMapping("/delivery-partners")
    @Operation(summary = "Get available delivery partners")
    public ResponseEntity<List<DeliveryPartnerResponse>> getDeliveryPartners() {
        return ResponseEntity.ok(storeManagerService.getAvailableDeliveryPartners());
    }

    @PostMapping("/assign-delivery")
    @Operation(summary = "Assign delivery partner to an order")
    public ResponseEntity<OrderResponse> assignDeliveryPartner(
            @Valid @RequestBody AssignDeliveryPartnerRequest request,
            @RequestParam String managerUsername) {
        return ResponseEntity.ok(storeManagerService.assignDeliveryPartner(request, managerUsername));
    }

    @PutMapping("/orders/{orderId}/out-for-delivery")
    @Operation(summary = "Mark order as out for delivery")
    public ResponseEntity<OrderResponse> markOutForDelivery(
            @PathVariable Long orderId,
            @RequestParam String managerUsername) {
        return ResponseEntity.ok(storeManagerService.markOutForDelivery(orderId, managerUsername));
    }
}
