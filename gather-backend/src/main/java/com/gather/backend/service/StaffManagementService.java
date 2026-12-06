package com.gather.backend.service;

import com.gather.backend.dto.StaffCreateRequest;
import com.gather.backend.dto.StaffResponse;
import com.gather.backend.model.StaffUser;
import com.gather.backend.repository.StaffUserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StaffManagementService {

    private final StaffUserRepository staffUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    public StaffManagementService(
            StaffUserRepository staffUserRepository,
            PasswordEncoder passwordEncoder,
            AuditLogService auditLogService) {
        this.staffUserRepository = staffUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
    }

    public List<StaffResponse> getAllStaff() {
        return staffUserRepository.findAll()
                .stream()
                .map(staff -> new StaffResponse(
                        staff.getId(),
                        staff.getUsername(),
                        staff.getRole()))
                .toList();
    }

    public StaffResponse createStaff(StaffCreateRequest request) {

        if (staffUserRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new RuntimeException("That username is already taken.");
        }

        StaffUser staff = new StaffUser();
        staff.setUsername(request.getUsername().trim());
        staff.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        staff.setRole(request.getRole());

        StaffUser savedStaff = staffUserRepository.save(staff);

        auditLogService.logAction(
                "STAFF_CREATED",
                "Created staff account: " + savedStaff.getUsername()
                        + " | Role: " + savedStaff.getRole());

        return new StaffResponse(
                savedStaff.getId(),
                savedStaff.getUsername(),
                savedStaff.getRole());
    }
}