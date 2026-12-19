package com.smart_mandi.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.smart_mandi.entity.User;
import com.smart_mandi.enums.AccountStatus;
import com.smart_mandi.enums.Role;
import com.smart_mandi.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class AdminBootstrapRunner implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.bootstrap.enabled:false}")
    private boolean bootstrapEnabled;

    @Value("${app.admin.bootstrap.email:}")
    private String adminEmail;

    @Value("${app.admin.bootstrap.password:}")
    private String adminPassword;

    @Value("${app.admin.bootstrap.full-name:KrishiLink Administrator}")
    private String adminFullName;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!bootstrapEnabled) {
            return;
        }
        if (!StringUtils.hasText(adminEmail) || !StringUtils.hasText(adminPassword)) {
            log.warn("Admin bootstrap is enabled, but ADMIN_EMAIL or ADMIN_PASSWORD is missing; skipping.");
            return;
        }
        if (adminPassword.length() < 12) {
            throw new IllegalStateException("ADMIN_PASSWORD must be at least 12 characters long.");
        }

        String normalizedEmail = adminEmail.trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail) || userRepository.existsByRole(Role.ADMIN)) {
            log.info("Initial administrator account already exists; bootstrap skipped.");
            return;
        }

        User admin = User.builder()
            .fullName(StringUtils.hasText(adminFullName) ? adminFullName.trim() : "KrishiLink Administrator")
            .email(normalizedEmail)
            .passwordHash(passwordEncoder.encode(adminPassword))
            .role(Role.ADMIN)
            .status(AccountStatus.ACTIVE)
            .build();

        userRepository.save(admin);
        log.info("Initial administrator account provisioned for email={}", normalizedEmail);
    }
}
