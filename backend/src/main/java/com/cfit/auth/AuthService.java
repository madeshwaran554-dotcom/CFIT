package com.cfit.auth;

import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {
    private final UserAccountRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginAttemptLimiter loginAttemptLimiter;
    private final String administratorEmail;

    public AuthService(UserAccountRepository users, PasswordEncoder passwordEncoder, JwtService jwtService,
                       LoginAttemptLimiter loginAttemptLimiter,
                       @Value("${cfit.admin.email}") String administratorEmail) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.loginAttemptLimiter = loginAttemptLimiter;
        this.administratorEmail = administratorEmail;
    }

    public Map<String, Object> register(Map<String, String> request) {
        String email = required(request, "email").trim().toLowerCase(Locale.ROOT);
        String name = required(request, "name").trim();
        String password = required(request, "password");
        if (!administratorEmail.isBlank() && email.equalsIgnoreCase(administratorEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This email is reserved for the configured administrator");
        }
        if (password.length() < 6 || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be 6-72 UTF-8 bytes");
        }
        if (users.findByEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        UserAccount account = users.save(new UserAccount(
                UUID.randomUUID().toString(), name, email, passwordEncoder.encode(password),
                "customer", "Active", LocalDate.now()));
        return session(account);
    }

    public Map<String, Object> login(Map<String, String> request, String clientAddress) {
        loginAttemptLimiter.check(clientAddress);
        String email = required(request, "email").trim();
        String password = required(request, "password");
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            loginAttemptLimiter.failed(clientAddress);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        UserAccount account = users.findByEmailIgnoreCase(email)
                .filter(user -> passwordEncoder.matches(password, user.getPasswordHash()))
                .filter(user -> "Active".equals(user.getStatus()))
                .orElse(null);
        if (account == null) {
            loginAttemptLimiter.failed(clientAddress);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        loginAttemptLimiter.succeeded(clientAddress);
        return session(account);
    }

    public Map<String, Object> publicUser(UserAccount user) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", user.getId());
        result.put("name", user.getName());
        result.put("email", user.getEmail());
        result.put("role", user.getRole());
        result.put("status", user.getStatus());
        result.put("registeredAt", user.getRegisteredAt().toString());
        return result;
    }

    private Map<String, Object> session(UserAccount user) {
        return Map.of("token", jwtService.issue(user), "user", publicUser(user));
    }

    private String required(Map<String, String> values, String key) {
        String value = values.get(key);
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, key + " is required");
        }
        return value;
    }
}
