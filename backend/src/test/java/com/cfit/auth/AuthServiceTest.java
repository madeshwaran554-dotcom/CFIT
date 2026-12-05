package com.cfit.auth;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.lang.reflect.Proxy;
import java.time.LocalDate;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

import static org.junit.jupiter.api.Assertions.*;

class AuthServiceTest {
    private final Map<String, UserAccount> accounts = new ConcurrentHashMap<>();
    private UserAccountRepository users;
    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private LoginAttemptLimiter loginAttemptLimiter;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        accounts.clear();
        users = (UserAccountRepository) Proxy.newProxyInstance(
                UserAccountRepository.class.getClassLoader(),
                new Class<?>[]{UserAccountRepository.class},
                (proxy, method, arguments) -> switch (method.getName()) {
                    case "findByEmailIgnoreCase" -> Optional.ofNullable(accounts.get(
                            ((String) arguments[0]).toLowerCase(java.util.Locale.ROOT)));
                    case "save" -> {
                        UserAccount account = (UserAccount) arguments[0];
                        accounts.put(account.getEmail(), account);
                        yield account;
                    }
                    case "toString" -> "In-memory user repository";
                    default -> throw new UnsupportedOperationException(method.getName());
                });
        passwordEncoder = new PasswordEncoder() {
            @Override
            public String encode(CharSequence rawPassword) {
                return "bcrypt:" + rawPassword;
            }

            @Override
            public boolean matches(CharSequence rawPassword, String encodedPassword) {
                return encode(rawPassword).equals(encodedPassword);
            }
        };
        jwtService = new JwtService(Base64.getEncoder().encodeToString(new byte[32]), 1);
        loginAttemptLimiter = new LoginAttemptLimiter();
        authService = new AuthService(users, passwordEncoder, jwtService, loginAttemptLimiter, "admin@cfit.test");
    }

    @Test
    void registrationAlwaysCreatesAnActiveCustomerWithHashedPassword() {
        Map<String, Object> result = authService.register(Map.of(
                "name", "Customer", "email", " Person@Example.com ", "password", "customer-password", "role", "administrator"));

        UserAccount account = accounts.get("person@example.com");
        assertNotNull(account);
        assertEquals("customer", account.getRole());
        assertEquals("Active", account.getStatus());
        assertEquals("person@example.com", account.getEmail());
        assertEquals("bcrypt:customer-password", account.getPasswordHash());
        assertNotNull(result.get("token"));
        assertFalse(((Map<?, ?>) result.get("user")).containsKey("passwordHash"));
    }

    @Test
    void registrationRejectsConfiguredAdministratorEmail() {
        ResponseStatusException exception = assertThrows(ResponseStatusException.class, () -> authService.register(Map.of(
                "name", "Admin", "email", "ADMIN@cfit.test", "password", "customer-password")));

        assertEquals(409, exception.getStatusCode().value());
        assertTrue(accounts.isEmpty());
    }

    @Test
    void loginRejectsInactiveAccountsEvenWithCorrectPassword() {
        UserAccount inactive = new UserAccount(
                "user-id", "Customer", "person@example.com", "bcrypt:customer-password", "customer", "Inactive",
                LocalDate.now());
        accounts.put(inactive.getEmail(), inactive);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class, () -> authService.login(Map.of(
                "email", "person@example.com", "password", "customer-password"), "127.0.0.1"));

        assertEquals(401, exception.getStatusCode().value());
    }
}
