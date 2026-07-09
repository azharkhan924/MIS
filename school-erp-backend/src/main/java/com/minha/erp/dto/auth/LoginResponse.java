package com.minha.erp.dto.auth;

public record LoginResponse(
    String accessToken,
    String refreshToken,
    long expiresInMs,
    UserSummary user
) {
    public record UserSummary(
        String id,
        String username,
        String fullName,
        String email,
        String role
    ) {
    }
}
