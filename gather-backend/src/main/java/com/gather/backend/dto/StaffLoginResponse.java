
package com.gather.backend.dto;

public class StaffLoginResponse {

    private String username;
    private String role;
    private String message;

    public StaffLoginResponse(String username, String role, String message) {
        this.username = username;
        this.role = role;
        this.message = message;
    }

    public String getUsername() {
        return username;
    }

    public String getRole() {
        return role;
    }

    public String getMessage() {
        return message;
    }
}
