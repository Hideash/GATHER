
package com.gather.backend.controller;

import com.gather.backend.dto.RegistrationResponse;
import com.gather.backend.service.RateLimitService;
import com.gather.backend.service.TicketService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tickets")
@CrossOrigin(origins = "http://localhost:5173")
public class TicketController {

    private final TicketService ticketService;
    private final RateLimitService rateLimitService;

    public TicketController(
            TicketService ticketService,
            RateLimitService rateLimitService) {
        this.ticketService = ticketService;
        this.rateLimitService = rateLimitService;
    }

    @GetMapping("/{ticketCode}")
    public ResponseEntity<RegistrationResponse> retrieveTicket(
            @PathVariable String ticketCode,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String mobile,
            HttpServletRequest request) {

        String clientIp = request.getRemoteAddr();

        boolean allowed = rateLimitService.isAllowed(
                "ticket-lookup:" + clientIp,
                10,
                60_000);

        if (!allowed) {
            return ResponseEntity.status(429).build();
        }

        RegistrationResponse response = ticketService.retrieveTicket(
                ticketCode,
                email,
                mobile);

        return ResponseEntity.ok(response);
    }
}
