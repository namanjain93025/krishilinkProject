package com.smart_mandi.controller;

import java.time.Duration;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.config.JwtProperties;
import com.smart_mandi.dto.auth.AuthResponse;
import com.smart_mandi.dto.auth.LoginRequest;
import com.smart_mandi.dto.auth.RegisterRequest;
import com.smart_mandi.dto.auth.UpdateProfileRequest;
import com.smart_mandi.dto.auth.UserProfileDto;
import com.smart_mandi.service.AuthService;
import com.smart_mandi.service.AuthService.AuthResult;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtProperties jwtProperties;

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken csrfToken) {
        return Map.of(
            "token", csrfToken.getToken(),
            "headerName", csrfToken.getHeaderName()
        );
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletRequest servletRequest) {

        AuthResult result = authService.register(
            request,
            servletRequest.getHeader("User-Agent"),
            extractClientIp(servletRequest)
        );

        return ResponseEntity.status(HttpStatus.CREATED)
            .header(HttpHeaders.SET_COOKIE, buildRefreshCookie(result.rawRefreshToken()).toString())
            .body(result.response());
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest servletRequest) {

        AuthResult result = authService.login(
            request,
            servletRequest.getHeader("User-Agent"),
            extractClientIp(servletRequest)
        );

        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, buildRefreshCookie(result.rawRefreshToken()).toString())
            .body(result.response());
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(
            @CookieValue(name = "${app.jwt.cookie-name:krishilink_refresh_token}", required = false) String refreshToken,
            HttpServletRequest servletRequest) {

        AuthResult result = authService.refresh(
            refreshToken,
            servletRequest.getHeader("User-Agent"),
            extractClientIp(servletRequest)
        );

        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, buildRefreshCookie(result.rawRefreshToken()).toString())
            .body(result.response());
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(
            @CookieValue(name = "${app.jwt.cookie-name:krishilink_refresh_token}", required = false) String refreshToken) {

        authService.logout(refreshToken);
        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, clearRefreshCookie().toString())
            .body(Map.of("message", "Logged out successfully"));
    }

    @GetMapping("/me")
    public UserProfileDto me(@AuthenticationPrincipal Jwt jwt) {
        Long userId = Long.parseLong(jwt.getSubject());
        return authService.getCurrentUser(userId);
    }

    @PutMapping("/me")
    public UserProfileDto updateProfile(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateProfileRequest request) {

        Long userId = Long.parseLong(jwt.getSubject());
        return authService.updateProfile(userId, request);
    }

    private ResponseCookie buildRefreshCookie(String rawRefreshToken) {
        return ResponseCookie.from(jwtProperties.getCookieName(), rawRefreshToken)
            .httpOnly(true)
            .secure(jwtProperties.isCookieSecure())
            .sameSite(jwtProperties.getCookieSameSite())
            .path(jwtProperties.getCookiePath())
            .maxAge(Duration.ofDays(jwtProperties.getRefreshTokenExpirationDays()))
            .build();
    }

    private ResponseCookie clearRefreshCookie() {
        return ResponseCookie.from(jwtProperties.getCookieName(), "")
            .httpOnly(true)
            .secure(jwtProperties.isCookieSecure())
            .sameSite(jwtProperties.getCookieSameSite())
            .path(jwtProperties.getCookiePath())
            .maxAge(0)
            .build();
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
