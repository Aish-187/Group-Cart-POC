package com.example.groupcart.service.impl;

import com.example.groupcart.dto.LoginRequest;
import com.example.groupcart.dto.LoginResponse;
import com.example.groupcart.dto.RegisterRequest;
import com.example.groupcart.entity.User;
import com.example.groupcart.entity.UserRole;
import com.example.groupcart.exception.BusinessException;
import com.example.groupcart.repository.UserRepository;
import com.example.groupcart.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;

    @Override
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new BusinessException("Invalid username or password"));

        if (!user.getPassword().equals(request.getPassword())) {
            throw new BusinessException("Invalid username or password");
        }

        return toResponse(user, "Login successful");
    }

    @Override
    @Transactional
    public LoginResponse register(RegisterRequest request) {
        UserRole role;
        try {
            role = UserRole.valueOf(request.getRole());
        } catch (IllegalArgumentException ex) {
            throw new BusinessException("Invalid role. Must be USER or DELIVERY_PARTNER.");
        }
        if (role == UserRole.STORE_MANAGER) {
            throw new BusinessException("Store manager accounts cannot be self-registered.");
        }

        String username = request.getUsername().trim();
        userRepository.findByUsername(username).ifPresent(u -> {
            throw new BusinessException("Username '" + username + "' is already taken.");
        });

        String address = null;
        if (role == UserRole.USER) {
            if (request.getAddress() == null || request.getAddress().trim().isEmpty()) {
                throw new BusinessException("Delivery address is required for customer accounts.");
            }
            String a = request.getAddress().trim();
            if (a.length() < 10) {
                throw new BusinessException("Delivery address is too short. Include street, city and postcode.");
            }
            if (!a.matches(".*\\d.*")) {
                throw new BusinessException("Delivery address should include a house / flat number or postcode.");
            }
            address = a;
        }

        User user = User.builder()
                .username(username)
                .password(request.getPassword())
                .fullName(request.getFullName().trim())
                .role(role)
                .address(address)
                .build();

        User saved = userRepository.save(user);
        return toResponse(saved, "Account created successfully");
    }

    private LoginResponse toResponse(User user, String message) {
        return LoginResponse.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .address(user.getAddress())
                .message(message)
                .build();
    }
}
