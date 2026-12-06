package com.gather.backend.controller;

import com.gather.backend.dto.StaffCreateRequest;
import com.gather.backend.dto.StaffResponse;
import com.gather.backend.service.StaffManagementService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/staff/users")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class StaffManagementController {

    private final StaffManagementService staffManagementService;

    public StaffManagementController(
            StaffManagementService staffManagementService) {
        this.staffManagementService = staffManagementService;
    }

    @GetMapping
    public ResponseEntity<List<StaffResponse>> getAllStaff() {
        return ResponseEntity.ok(staffManagementService.getAllStaff());
    }

    @PostMapping
    public ResponseEntity<StaffResponse> createStaff(
            @Valid @RequestBody StaffCreateRequest request) {

        StaffResponse response = staffManagementService.createStaff(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}