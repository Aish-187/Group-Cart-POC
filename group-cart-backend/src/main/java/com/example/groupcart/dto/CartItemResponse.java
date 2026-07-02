package com.example.groupcart.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartItemResponse {
    private Long id;
    private Long cartId;
    private Long itemId;
    private String itemName;
    private String category;
    private Integer quantity;
    private Double price;
    private Double subtotal;
    private String addedBy;
}
