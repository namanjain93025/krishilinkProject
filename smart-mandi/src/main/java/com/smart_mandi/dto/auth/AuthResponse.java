package com.smart_mandi.dto.auth;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthResponse {

    private String accessToken;
    private String tokenType;
    private long expiresInSeconds;
    private UserProfileDto user;
}
