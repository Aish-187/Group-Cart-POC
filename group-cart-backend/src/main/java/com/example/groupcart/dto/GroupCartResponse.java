package com.example.groupcart.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GroupCartResponse {
    private Long id;
    private String cartName;
    private String createdBy;
    private String shareCode;
    private String status;
    private LocalDateTime createdAt;
    private LocalDate deliveryDate;
    private LocalTime deliveryTime;
}
