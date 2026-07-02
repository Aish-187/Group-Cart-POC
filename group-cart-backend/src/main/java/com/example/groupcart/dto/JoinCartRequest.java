package com.example.groupcart.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class JoinCartRequest {
    @NotBlank(message = "Username is required")
    private String username;
}
