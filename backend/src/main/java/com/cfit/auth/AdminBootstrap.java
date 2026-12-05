package com.cfit.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

@Configuration
public class AdminBootstrap {
    @Bean
    ApplicationRunner createConfiguredAdministrator(
            UserAccountRepository users,
            PasswordEncoder passwordEncoder,
            @Value("${cfit.admin.email}") String email,
            @Value("${cfit.admin.password}") String password) {
        return args -> {
            if (email.isBlank() || password.isBlank()) {
                return;
            }
            if (password.length() < 12 || password.getBytes(StandardCharsets.UTF_8).length > 72) {
                throw new IllegalStateException("Configured administrator password must be 12-72 UTF-8 bytes");
            }
            String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
            var configuredAccount = users.findByEmailIgnoreCase(normalizedEmail);
            if (configuredAccount.isEmpty()) {
                users.save(new UserAccount(UUID.randomUUID().toString(), "CFIT Administrator",
                        normalizedEmail, passwordEncoder.encode(password), "administrator",
                        "Active", LocalDate.now()));
            } else if (!"administrator".equals(configuredAccount.get().getRole())) {
                throw new IllegalStateException("Configured administrator email is already assigned to a customer account");
            }
        };
    }
}
