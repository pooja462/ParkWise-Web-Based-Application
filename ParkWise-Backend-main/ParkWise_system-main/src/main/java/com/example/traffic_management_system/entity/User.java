
        package com.example.traffic_management_system.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    private String userName;

    @Column(unique = true, nullable = false)
    private String userEmail;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String userPassword;

    @Enumerated(EnumType.STRING)
    private Role role;

    private boolean officerActivated;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String officerActivationCode;

    public User() {
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getUserPassword() {
        return userPassword;
    }

    public void setUserPassword(String userPassword) {
        this.userPassword = userPassword;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public boolean isOfficerActivated() {
        return officerActivated;
    }

    public void setOfficerActivated(boolean officerActivated) {
        this.officerActivated = officerActivated;
    }

    public String getOfficerActivationCode() {
        return officerActivationCode;
    }

    public void setOfficerActivationCode(String officerActivationCode) {
        this.officerActivationCode = officerActivationCode;
    }
}
