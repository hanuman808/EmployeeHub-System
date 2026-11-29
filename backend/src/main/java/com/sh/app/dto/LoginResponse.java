package com.sh.app.dto;

public record LoginResponse(String token, String tokenType, long expiresInSeconds, EmployeeResponse user) {
}
