
package com.gather.backend.service;

import com.gather.backend.dto.RegistrationResponse;
import com.gather.backend.model.Event;
import com.gather.backend.model.Registration;
import com.gather.backend.repository.EventRepository;
import com.gather.backend.repository.RegistrationRepository;
import com.gather.backend.service.AuditLogService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class RegistrationService {

    private final RegistrationRepository registrationRepository;
    private final EventRepository eventRepository;
    private static final List<String> ACTIVE_STATUSES = List.of("CONFIRMED", "CHECKED_IN");
    private static final List<String> DUPLICATE_CHECK_STATUSES = List.of("CONFIRMED", "CHECKED_IN", "WAITLISTED");
    private static final String CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final SecureRandom RANDOM = new SecureRandom();
    private final EmailService emailService;
    private final AuditLogService auditLogService;

    public RegistrationService(
            RegistrationRepository registrationRepository,
            EventRepository eventRepository,
            EmailService emailService,
            AuditLogService auditLogService) {

        this.registrationRepository = registrationRepository;
        this.eventRepository = eventRepository;
        this.emailService = emailService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public RegistrationResponse registerAttendee(
            Long eventId,
            String fullName,
            String email,
            String mobile) {

        Event event = eventRepository.findByIdWithLock(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found."));

        if (!"PUBLISHED".equals(event.getStatus())) {
            throw new RuntimeException(
                    "Registration is not available for this event.");
        }

        if (event.getEndDateTime().isBefore(LocalDateTime.now())) {
            throw new RuntimeException(
                    "This event has already ended.");
        }

        boolean alreadyRegistered = registrationRepository
                .existsByEventIdAndEmailIgnoreCaseAndStatusIn(
                        eventId,
                        email.trim(),
                        DUPLICATE_CHECK_STATUSES);

        if (alreadyRegistered) {
            throw new RuntimeException(
                    "You are already registered for this event.");
        }

        long currentRegistrations = registrationRepository.countByEventIdAndStatusIn(
                eventId,
                ACTIVE_STATUSES);

        boolean isWaitlisted = currentRegistrations >= event.getCapacity();

        Registration registration = new Registration();

        registration.setFullName(fullName.trim());
        registration.setEmail(email.trim().toLowerCase());
        registration.setMobile(mobile.trim());
        registration.setTicketCode(generateTicketCode());
        registration.setStatus(isWaitlisted ? "WAITLISTED" : "CONFIRMED");
        registration.setEvent(event);

        Registration savedRegistration = registrationRepository.save(registration);

        emailService.sendRegistrationEmail(savedRegistration);

        return convertToResponse(savedRegistration);
    }

    private RegistrationResponse convertToResponse(
            Registration registration) {

        RegistrationResponse response = new RegistrationResponse();

        response.setRegistrationId(registration.getId());
        response.setFullName(registration.getFullName());
        response.setEmail(registration.getEmail());
        response.setMobile(registration.getMobile());
        response.setTicketCode(registration.getTicketCode());
        response.setStatus(registration.getStatus());

        Event event = registration.getEvent();

        response.setEventId(event.getId());
        response.setEventTitle(event.getTitle());
        response.setVenue(event.getVenue());
        response.setStartDateTime(event.getStartDateTime());
        response.setEndDateTime(event.getEndDateTime());

        return response;
    }

    private String generateTicketCode() {

        StringBuilder code = new StringBuilder("GTH-");

        for (int i = 0; i < 10; i++) {
            int index = RANDOM.nextInt(CHARACTERS.length());
            code.append(CHARACTERS.charAt(index));
        }

        return code.toString();
    }

    @Transactional
    public Registration cancelRegistration(Long registrationId) {
        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found."));

        if ("CHECKED_IN".equals(registration.getStatus())) {
            throw new RuntimeException(
                    "Cannot cancel a registration that has already checked in.");
        }

        if ("CANCELLED".equals(registration.getStatus())) {
            throw new RuntimeException("This registration is already cancelled.");
        }

        boolean wasConfirmed = "CONFIRMED".equals(registration.getStatus());

        registration.setStatus("CANCELLED");
        Registration savedRegistration = registrationRepository.save(registration);
        auditLogService.logAction(
                "REGISTRATION_CANCELLED",
                "Cancelled registration for: " + savedRegistration.getFullName()
                        + " | Ticket: " + savedRegistration.getTicketCode()
                        + " | Event: " + savedRegistration.getEvent().getTitle());

        if (wasConfirmed) {
            registrationRepository
                    .findFirstByEventIdAndStatusOrderByRegisteredAtAsc(
                            registration.getEvent().getId(),
                            "WAITLISTED")
                    .ifPresent(nextAttendee -> {
                        nextAttendee.setStatus("CONFIRMED");

                        Registration promotedRegistration = registrationRepository.save(nextAttendee);

                        emailService.sendWaitlistPromotionEmail(promotedRegistration);
                        auditLogService.logAction(
                                "WAITLIST_PROMOTED",
                                "Promoted attendee: " + promotedRegistration.getFullName()
                                        + " | Ticket: " + promotedRegistration.getTicketCode()
                                        + " | Event: " + promotedRegistration.getEvent().getTitle());
                    });
        }

        return savedRegistration;
    }
}
