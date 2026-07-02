package com.example.groupcart.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupCart {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String cartName;
    private String createdBy;

    @Column(unique = true, nullable = false)
    private String shareCode;

    @Enumerated(EnumType.STRING)
    private CartStatus status;

    private LocalDateTime createdAt;
    private LocalDate deliveryDate;
    private LocalTime deliveryTime;
}
