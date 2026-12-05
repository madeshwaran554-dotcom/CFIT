package com.cfit.auth;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class LoginAttemptLimiter {
    private static final int MAX_FAILURES = 10;
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private final ConcurrentHashMap<String, Attempts> attemptsByAddress = new ConcurrentHashMap<>();

    public void check(String address) {
        String key = normalize(address);
        Instant now = Instant.now();
        Attempts attempts = attemptsByAddress.compute(key, (ignored, current) ->
                current == null || current.startedAt.plus(WINDOW).isBefore(now) ? new Attempts(now) : current);
        synchronized (attempts) {
            if (attempts.failures >= MAX_FAILURES) {
                throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many login attempts; try again later");
            }
        }
    }

    public void failed(String address) {
        String key = normalize(address);
        Instant now = Instant.now();
        attemptsByAddress.compute(key, (ignored, current) -> {
            Attempts attempts = current == null || current.startedAt.plus(WINDOW).isBefore(now)
                    ? new Attempts(now) : current;
            synchronized (attempts) {
                attempts.failures++;
            }
            return attempts;
        });
        if (attemptsByAddress.size() > 10_000) {
            attemptsByAddress.entrySet().removeIf(entry ->
                    entry.getValue().startedAt.plus(WINDOW).isBefore(now));
        }
    }

    public void succeeded(String address) {
        attemptsByAddress.remove(normalize(address));
    }

    private String normalize(String address) {
        return address == null || address.isBlank() ? "unknown" : address;
    }

    private static final class Attempts {
        private final Instant startedAt;
        private int failures;

        private Attempts(Instant startedAt) {
            this.startedAt = startedAt;
        }
    }
}
