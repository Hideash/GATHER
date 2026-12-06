package com.gather.backend.service;

import com.gather.backend.dto.StaffLoginRequest;
import com.gather.backend.dto.StaffLoginResponse;
import com.gather.backend.model.StaffUser;
import com.gather.backend.repository.StaffUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class StaffAuthService {

    private final StaffUserRepository staffUserRepository;
    private final PasswordEncoder passwordEncoder;

    public StaffAuthService(
            StaffUserRepository staffUserRepository,
            PasswordEncoder passwordEncoder) {
        this.staffUserRepository = staffUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public StaffLoginResponse login(StaffLoginRequest request) {

        StaffUser staff = staffUserRepository
                .findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid username or password."));

        if (!passwordEncoder.matches(
                request.getPassword(),
                staff.getPasswordHash())) {
            throw new RuntimeException("Invalid username or password.");
        }

        return new StaffLoginResponse(
                staff.getUsername(),
                staff.getRole(),
                "Login successful.");
    }
}
