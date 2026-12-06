package com.gather.backend.service;

import com.gather.backend.model.Registration;
import com.gather.backend.repository.RegistrationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class CheckInService {

    private final RegistrationRepository registrationRepository;
    private final AuditLogService auditLogService;

    public CheckInService(
            RegistrationRepository registrationRepository,
            AuditLogService auditLogService) {
        this.registrationRepository = registrationRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public Map<String, Object> checkIn(String ticketCode, Long eventId) {

        Registration registration = registrationRepository
                .findByTicketCodeWithLock(ticketCode.trim())
                .orElse(null);

        Map<String, Object> response = new HashMap<>();

        if (registration == null) {
            response.put("result", "INVALID");
            response.put("message", "Invalid ticket.");
            return response;
        }

        if (!registration.getEvent().getId().equals(eventId)) {
            response.put("result", "INVALID");
            response.put("message", "Invalid ticket.");
            return response;
        }

        if ("CHECKED_IN".equals(registration.getStatus())) {
            response.put("result", "ALREADY_CHECKED_IN");
            response.put("message", "Already checked in.");
            response.put("checkedInAt", registration.getCheckedInAt());
            return response;
        }

        if ("WAITLISTED".equals(registration.getStatus())) {
            response.put("result", "WAITLISTED");
            response.put("message", "On waitlist — not confirmed.");
            return response;
        }

        if (!"CONFIRMED".equals(registration.getStatus())) {
            response.put("result", "INVALID");
            response.put("message", "Invalid ticket.");
            return response;
        }

        registration.setStatus("CHECKED_IN");
        registration.setCheckedInAt(LocalDateTime.now());

        registrationRepository.save(registration);
        auditLogService.logAction(
                "CHECK_IN",
                "Checked in attendee: " + registration.getFullName()
                        + " | Ticket: " + registration.getTicketCode()
                        + " | Event: " + registration.getEvent().getTitle());

        response.put("result", "CHECKED_IN");
        response.put("message", "Checked in successfully.");
        response.put("checkedInAt", registration.getCheckedInAt());
        response.put("fullName", registration.getFullName());
        response.put("ticketCode", registration.getTicketCode());

        return response;
    }

    @Transactional
    public Registration undoCheckIn(Long registrationId) {

        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found."));

        if (!"CHECKED_IN".equals(registration.getStatus())) {
            throw new RuntimeException(
                    "Only checked-in registrations can be reverted.");
        }

        registration.setStatus("CONFIRMED");
        registration.setCheckedInAt(null);

        Registration savedRegistration = registrationRepository.save(registration);

        auditLogService.logAction(
                "UNDO_CHECK_IN",
                "Undid check-in for attendee: " + savedRegistration.getFullName()
                        + " | Ticket: " + savedRegistration.getTicketCode()
                        + " | Event: " + savedRegistration.getEvent().getTitle());

        return savedRegistration;
    }
}
