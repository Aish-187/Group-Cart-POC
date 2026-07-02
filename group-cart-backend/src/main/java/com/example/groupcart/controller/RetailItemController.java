package com.example.groupcart.controller;

import com.example.groupcart.entity.RetailItem;
import com.example.groupcart.service.RetailItemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
@Tag(name = "Retail Items", description = "Manage retail items")
public class RetailItemController {

    private final RetailItemService retailItemService;

    @GetMapping
    @Operation(summary = "Get all retail items")
    public ResponseEntity<List<RetailItem>> getAllItems() {
        return ResponseEntity.ok(retailItemService.getAllItems());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get retail item by ID")
    public ResponseEntity<RetailItem> getItemById(@PathVariable Long id) {
        return ResponseEntity.ok(retailItemService.getItemById(id));
    }
}
