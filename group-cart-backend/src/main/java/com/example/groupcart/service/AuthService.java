package com.example.groupcart.service;

import com.example.groupcart.dto.LoginRequest;
import com.example.groupcart.dto.LoginResponse;
import com.example.groupcart.dto.RegisterRequest;

public interface AuthService {
    LoginResponse login(LoginRequest request);
    LoginResponse register(RegisterRequest request);
}
