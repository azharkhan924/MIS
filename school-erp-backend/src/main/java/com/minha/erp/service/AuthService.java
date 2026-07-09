package com.minha.erp.service;

import com.minha.erp.dto.auth.LoginResponse;
import com.minha.erp.entity.RefreshToken;
import com.minha.erp.entity.User;
import com.minha.erp.exception.AuthenticationFailedException;
import com.minha.erp.repository.RefreshTokenRepository;
import com.minha.erp.repository.UserRepository;
import com.minha.erp.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.Base64;

@Service
public class AuthService {

    private static final int MAX_LOGIN_ATTEMPTS = 5;
    private static final long LOCKOUT_MINUTES = 15;

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;

    public AuthService(
        UserRepository userRepository,
        RefreshTokenRepository refreshTokenRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        AuditService auditService
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.auditService = auditService;
    }

    @Transactional
    public LoginResponse login(String username, String rawPassword, String ipAddress) {
        User user = userRepository.findByUsernameIgnoreCase(username)
            .orElseThrow(() -> new AuthenticationFailedException("Invalid username or password."));

        if (!user.isAccountNonLocked()) {
            throw new AuthenticationFailedException(
                "Account is temporarily locked due to repeated failed attempts. Try again later.");
        }

        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            registerFailedAttempt(user);
            auditService.log(username, "LOGIN_FAILED", "User", user.getId().toString(), "Invalid password", ipAddress);
            throw new AuthenticationFailedException("Invalid username or password.");
        }

        if (!user.isEnabled()) {
            throw new AuthenticationFailedException("This account has been disabled. Contact the administrator.");
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);

        String accessToken = jwtService.generateAccessToken(user.getId(), user.getUsername(), user.getRole().name());
        String refreshToken = jwtService.generateRefreshToken(user.getId(), user.getUsername());

        refreshTokenRepository.save(new RefreshToken(
            user, hash(refreshToken), Instant.now().plusMillis(jwtService.getRefreshTokenExpiryMs())
        ));

        auditService.log(username, "LOGIN_SUCCESS", "User", user.getId().toString(), null, ipAddress);

        return new LoginResponse(
            accessToken,
            refreshToken,
            jwtService.getAccessTokenExpiryMs(),
            new LoginResponse.UserSummary(
                user.getId().toString(), user.getUsername(), user.getFullName(), user.getEmail(), user.getRole().name()
            )
        );
    }

    @Transactional
    public LoginResponse refresh(String refreshToken) {
        if (!jwtService.isStructurallyValid(refreshToken) || !"refresh".equals(jwtService.extractTokenType(refreshToken))) {
            throw new AuthenticationFailedException("Invalid refresh token.");
        }

        RefreshToken stored = refreshTokenRepository.findByTokenHash(hash(refreshToken))
            .orElseThrow(() -> new AuthenticationFailedException("Refresh token not recognized."));

        if (!stored.isValid()) {
            throw new AuthenticationFailedException("Refresh token has expired or been revoked. Please log in again.");
        }

        User user = stored.getUser();
        stored.setRevoked(true);
        refreshTokenRepository.save(stored);

        String newAccessToken = jwtService.generateAccessToken(user.getId(), user.getUsername(), user.getRole().name());
        String newRefreshToken = jwtService.generateRefreshToken(user.getId(), user.getUsername());

        refreshTokenRepository.save(new RefreshToken(
            user, hash(newRefreshToken), Instant.now().plusMillis(jwtService.getRefreshTokenExpiryMs())
        ));

        return new LoginResponse(
            newAccessToken,
            newRefreshToken,
            jwtService.getAccessTokenExpiryMs(),
            new LoginResponse.UserSummary(
                user.getId().toString(), user.getUsername(), user.getFullName(), user.getEmail(), user.getRole().name()
            )
        );
    }

    @Transactional
    public void logout(String username) {
        userRepository.findByUsernameIgnoreCase(username).ifPresent(user ->
            refreshTokenRepository.deleteByUserId(user.getId()));
    }

    private void registerFailedAttempt(User user) {
        int attempts = user.getFailedLoginAttempts() + 1;
        user.setFailedLoginAttempts(attempts);
        if (attempts >= MAX_LOGIN_ATTEMPTS) {
            user.setLockedUntil(Instant.now().plusSeconds(LOCKOUT_MINUTES * 60));
        }
        userRepository.save(user);
    }

    private String hash(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return Base64.getEncoder().encodeToString(digest.digest(value.getBytes()));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
