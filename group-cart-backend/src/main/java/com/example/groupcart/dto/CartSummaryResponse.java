package com.example.groupcart.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartSummaryResponse {
    private Long cartId;
    private String cartName;
    private String createdBy;
    private String status;
    private LocalDate deliveryDate;
    private LocalTime deliveryTime;
    private List<CartItemResponse> items;
    private List<String> participants;
    private Double totalAmount;

    /** Per-participant amount owed (username -> total for their items). */
    private Map<String, Double> splitByUser;

    /** Payment records for the cart. */
    private List<PaymentResponse> payments;

    /** True when every participant has a PAID payment. */
    private Boolean allPaid;
}
