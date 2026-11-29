package com.sh.app.services;

import java.util.Locale;

import com.sh.app.security.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sh.app.dto.EmployeeResponse;
import com.sh.app.dto.LoginRequest;
import com.sh.app.dto.LoginResponse;
import com.sh.app.entity.Employee;
import com.sh.app.entity.Role;
import com.sh.app.exception.ResourceNotFoundException;
import com.sh.app.mapper.EmployeeMapper;
import com.sh.app.repositories.EmployeeRepo;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final AuthenticationManager authenticationManager;
    private final EmployeeRepo repo;
    private final EmployeeMapper mapper;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager, EmployeeRepo repo,
                       EmployeeMapper mapper, JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.repo = repo;
        this.mapper = mapper;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);

        // Throws BadCredentialsException when the email or password is wrong
        authenticationManager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(email, req.password()));

        Employee employee = repo.findByEmail(email)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));
        Role role = employee.getRole() == null ? Role.EMPLOYEE : employee.getRole();

        String token = jwtService.generateToken(employee.getEmail(), role.name());
        log.info("Login successful for employee id={} role={}", employee.getId(), role);
        return new LoginResponse(token, "Bearer", jwtService.getExpirationSeconds(), mapper.toResponse(employee));
    }

    @Transactional(readOnly = true)
    public EmployeeResponse currentUser(String email) {
        return repo.findByEmail(email)
                .map(mapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
