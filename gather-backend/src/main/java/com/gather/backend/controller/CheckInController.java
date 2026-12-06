package com.gather.backend.controller;

import com.gather.backend.service.CheckInService;
import com.gather.backend.service.RateLimitService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.gather.backend.model.Registration;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;

@RestController
@RequestMapping("/api/check-in")
@CrossOrigin(origins = "http://localhost:5173")
public class CheckInController {

    private final CheckInService checkInService;
    private final RateLimitService rateLimitService;

    public CheckInController(
            CheckInService checkInService,
            RateLimitService rateLimitService) {
        this.checkInService = checkInService;
        this.rateLimitService = rateLimitService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> checkIn(
            @RequestParam String ticketCode,
            @RequestParam Long eventId,
            HttpServletRequest request) {

        String clientIp = request.getRemoteAddr();

        boolean allowed = rateLimitService.isAllowed(
                "check-in:" + clientIp,
                60,
                60_000);

        if (!allowed) {
            return ResponseEntity.status(429).build();
        }

        Map<String, Object> response = checkInService.checkIn(
                ticketCode,
                eventId);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/undo/{registrationId}")
    public ResponseEntity<Registration> undoCheckIn(
            @PathVariable Long registrationId) {

        Registration registration = checkInService.undoCheckIn(registrationId);

        return ResponseEntity.ok(registration);
    }
}
