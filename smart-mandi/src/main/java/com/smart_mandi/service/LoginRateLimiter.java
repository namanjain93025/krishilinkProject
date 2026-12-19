package com.smart_mandi.service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LoginRateLimiter {

    private static final int MAX_ATTEMPTS = 5;
    private static final Duration WINDOW = Duration.ofMinutes(15);

    private final Map<String, AttemptWindow> attempts = new ConcurrentHashMap<>();

    public void checkAllowed(String key) {
        AttemptWindow window = attempts.get(key);
        if (window == null) {
            return;
        }
        Instant now = Instant.now();
        if (window.windowStart.plus(WINDOW).isBefore(now)) {
            attempts.remove(key);
            return;
        }
        if (window.count >= MAX_ATTEMPTS) {
            throw new ResponseStatusException(
                HttpStatus.TOO_MANY_REQUESTS,
                "Too many failed login attempts. Please try again later."
            );
        }
    }

    public void recordFailure(String key) {
        Instant now = Instant.now();
        attempts.compute(key, (k, existing) -> {
            if (existing == null || existing.windowStart.plus(WINDOW).isBefore(now)) {
                return new AttemptWindow(1, now);
            }
            return new AttemptWindow(existing.count + 1, existing.windowStart);
        });
    }

    public void reset(String key) {
        attempts.remove(key);
    }

    private record AttemptWindow(int count, Instant windowStart) {
    }
}
