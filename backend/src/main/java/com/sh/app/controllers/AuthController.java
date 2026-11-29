package com.sh.app.controllers;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sh.app.dto.EmployeeResponse;
import com.sh.app.dto.LoginRequest;
import com.sh.app.dto.LoginResponse;
import com.sh.app.services.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // Public: exchanges email + password for a JWT
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    // Any signed-in user: returns their own profile (the token's email is the principal name)
    @GetMapping("/me")
    public EmployeeResponse me(Authentication authentication) {
        return authService.currentUser(authentication.getName());
    }
}
