package com.gather.backend.controller;

import com.gather.backend.dto.RegistrationRequest;
import com.gather.backend.dto.RegistrationResponse;
import com.gather.backend.service.RegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.gather.backend.model.Registration;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/api/registrations")
@CrossOrigin(origins = "http://localhost:5173")
public class RegistrationController {

    private final RegistrationService registrationService;

    public RegistrationController(
            RegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @PostMapping
    public ResponseEntity<RegistrationResponse> registerAttendee(
            @RequestParam Long eventId,
            @Valid @RequestBody RegistrationRequest request) {

        RegistrationResponse response = registrationService.registerAttendee(
                eventId,
                request.getFullName(),
                request.getEmail(),
                request.getMobile());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @PutMapping("/{registrationId}/cancel")
    public ResponseEntity<Registration> cancelRegistration(
            @PathVariable Long registrationId) {

        Registration cancelled = registrationService.cancelRegistration(registrationId);

        return ResponseEntity.ok(cancelled);
    }
}
