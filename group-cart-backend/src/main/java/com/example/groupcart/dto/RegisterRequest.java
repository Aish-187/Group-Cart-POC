package com.example.groupcart.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 30, message = "Username must be between 3 and 30 characters")
    @Pattern(regexp = "^[a-zA-Z0-9._-]+$", message = "Username may contain letters, digits, dot, dash and underscore only")
    private String username;

    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 60, message = "Password must be at least 6 characters")
    private String password;

    @NotBlank(message = "Full name is required")
    @Size(max = 80)
    private String fullName;

    /** USER or DELIVERY_PARTNER (STORE_MANAGER accounts are seeded, not self-registered). */
    @NotBlank(message = "Role is required")
    private String role;

    /** Required when role is USER; ignored for DELIVERY_PARTNER. */
    private String address;
}
