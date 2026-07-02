package com.example.groupcart.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateCartRequest {
    @NotBlank(message = "Cart name is required")
    @Size(min = 3, max = 60, message = "Cart name must be between 3 and 60 characters")
    private String cartName;

    @NotBlank(message = "Username is required")
    private String username;
}
