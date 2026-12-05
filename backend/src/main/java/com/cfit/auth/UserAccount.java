package com.cfit.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "user_accounts")
public class UserAccount {
    @Id
    @Column(length = 36)
    private String id;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(nullable = false, unique = true, length = 254)
    private String email;
    @Column(nullable = false, length = 100)
    private String passwordHash;
    @Column(nullable = false, length = 24)
    private String role;
    @Column(nullable = false, length = 16)
    private String status;
    @Column(nullable = false)
    private LocalDate registeredAt;

    protected UserAccount() {}

    public UserAccount(String id, String name, String email, String passwordHash, String role, String status, LocalDate registeredAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.status = status;
        this.registeredAt = registeredAt;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public String getRole() { return role; }
    public String getStatus() { return status; }
    public LocalDate getRegisteredAt() { return registeredAt; }
    public void setName(String name) { this.name = name; }
    public void setStatus(String status) { this.status = status; }
}
