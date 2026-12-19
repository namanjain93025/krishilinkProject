package com.smart_mandi.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import lombok.Getter;
import lombok.Setter;

@Configuration
@ConfigurationProperties(prefix = "app.jwt")
@Getter
@Setter
public class JwtProperties {

    private String secret;

    private String issuer = "krishilink-smart-mandi";

    private String audience = "krishilink-web";

    private long accessTokenExpirationMinutes = 15;

    private long refreshTokenExpirationDays = 7;

    private String cookieName = "krishilink_refresh_token";

    private boolean cookieSecure = false;

    private String cookieSameSite = "Lax";

    private String cookiePath = "/api/auth";
}
