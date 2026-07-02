package com.example.groupcart.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "cart_payment",
       uniqueConstraints = @UniqueConstraint(columnNames = {"cart_id", "username"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartPayment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "cart_id", nullable = false)
    private Long cartId;

    @Column(nullable = false)
    private String username;

    @Column(nullable = false)
    private Double amount;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method")
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status;

    private String reference; // e.g. UPI txn id / masked card / etc.

    private LocalDateTime paidAt;
}
