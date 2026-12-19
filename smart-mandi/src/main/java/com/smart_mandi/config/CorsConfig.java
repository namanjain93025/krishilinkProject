package com.smart_mandi.config;

import org.springframework.context.annotation.Configuration;

/**
 * CORS is configured centrally via {@link SecurityConfig#corsConfigurationSource()}
 * so Spring Security's CorsFilter handles preflight and credentialed requests consistently.
 */
@Configuration
public class CorsConfig {
}
