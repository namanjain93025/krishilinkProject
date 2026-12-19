package com.smart_mandi.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.auth.AuthResponse;
import com.smart_mandi.dto.auth.LoginRequest;
import com.smart_mandi.dto.auth.RegisterRequest;
import com.smart_mandi.dto.auth.UpdateProfileRequest;
import com.smart_mandi.dto.auth.UserProfileDto;
import com.smart_mandi.entity.User;
import com.smart_mandi.enums.AccountStatus;
import com.smart_mandi.enums.Role;
import com.smart_mandi.repository.UserRepository;
import com.smart_mandi.service.RefreshTokenService.RotationResult;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenService jwtTokenService;
    private final RefreshTokenService refreshTokenService;
    private final LoginRateLimiter loginRateLimiter;

    @Transactional
    public AuthResult register(RegisterRequest request, String userAgent, String ipAddress) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        User user = User.builder()
            .fullName(request.getFullName().trim())
            .email(normalizedEmail)
            .phoneNumber(normalizePhone(request.getPhoneNumber()))
            .passwordHash(passwordEncoder.encode(request.getPassword()))
            .role(Role.FARMER)
            .status(AccountStatus.ACTIVE)
            .build();

        user = userRepository.save(user);
        return issueTokens(user, userAgent, ipAddress);
    }

    @Transactional
    public AuthResult login(LoginRequest request, String userAgent, String ipAddress) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        String rateKey = buildRateLimitKey(ipAddress, normalizedEmail);
        loginRateLimiter.checkAllowed(rateKey);

        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
            );
        } catch (AuthenticationException ex) {
            loginRateLimiter.recordFailure(rateKey);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, INVALID_CREDENTIALS_MESSAGE);
        }

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, INVALID_CREDENTIALS_MESSAGE));

        if (user.getStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, INVALID_CREDENTIALS_MESSAGE);
        }

        loginRateLimiter.reset(rateKey);
        return issueTokens(user, userAgent, ipAddress);
    }

    public AuthResult refresh(String rawRefreshToken, String userAgent, String ipAddress) {
        RotationResult rotated = refreshTokenService.rotateRefreshToken(rawRefreshToken, userAgent, ipAddress);
        String accessToken = jwtTokenService.generateAccessToken(rotated.user());
        return new AuthResult(
            AuthResponse.builder()
                .accessToken(accessToken)
                .tokenType("Bearer")
                .expiresInSeconds(jwtTokenService.getAccessTokenExpirationSeconds())
                .user(UserProfileDto.from(rotated.user()))
                .build(),
            rotated.rawRefreshToken()
        );
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        refreshTokenService.revokeRefreshToken(rawRefreshToken);
    }

    @Transactional(readOnly = true)
    public UserProfileDto getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return UserProfileDto.from(user);
    }

    @Transactional
    public UserProfileDto updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setFullName(request.getFullName().trim());
        user.setPhoneNumber(normalizePhone(request.getPhoneNumber()));
        user = userRepository.save(user);
        return UserProfileDto.from(user);
    }

    private AuthResult issueTokens(User user, String userAgent, String ipAddress) {
        String accessToken = jwtTokenService.generateAccessToken(user);
        String rawRefreshToken = refreshTokenService.createRefreshToken(user, userAgent, ipAddress);

        AuthResponse response = AuthResponse.builder()
            .accessToken(accessToken)
            .tokenType("Bearer")
            .expiresInSeconds(jwtTokenService.getAccessTokenExpirationSeconds())
            .user(UserProfileDto.from(user))
            .build();

        return new AuthResult(response, rawRefreshToken);
    }

    private String buildRateLimitKey(String ipAddress, String email) {
        String ip = StringUtils.hasText(ipAddress) ? ipAddress.trim() : "unknown";
        return ip + ":" + email;
    }

    private String normalizePhone(String phone) {
        return StringUtils.hasText(phone) ? phone.trim() : null;
    }

    public record AuthResult(AuthResponse response, String rawRefreshToken) {
    }
}
