package com.cfit.auth;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {
    private final String secret = Base64.getEncoder().encodeToString(new byte[32]);

    @Test
    void issuesSignedTokensWithUserSubjectAndExpiry() {
        JwtService jwtService = new JwtService(secret, 1);
        UserAccount user = new UserAccount(
                "user-id", "Customer", "person@example.com", "hash", "customer", "Active", LocalDate.now());

        var claims = jwtService.parse(jwtService.issue(user));

        assertEquals("user-id", claims.getSubject());
        assertEquals("customer", claims.get("role"));
        assertNotNull(claims.getExpiration());
    }

    @Test
    void refusesMissingOrWeakJwtSecrets() {
        assertThrows(IllegalStateException.class, () -> new JwtService("", 1));
        assertThrows(IllegalStateException.class, () -> new JwtService(
                Base64.getEncoder().encodeToString(new byte[16]), 1));
        assertThrows(IllegalStateException.class, () -> new JwtService(secret, 0));
    }
}
