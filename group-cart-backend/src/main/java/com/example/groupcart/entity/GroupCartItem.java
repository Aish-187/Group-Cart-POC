package com.example.groupcart.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupCartItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long cartId;
    private Long itemId;
    private String itemName;
    private String category;
    private Integer quantity;
    private Double price;
    private String addedBy;
}
