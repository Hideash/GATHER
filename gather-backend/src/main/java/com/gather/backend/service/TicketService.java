
package com.gather.backend.service;

import com.gather.backend.dto.RegistrationResponse;
import com.gather.backend.model.Registration;
import com.gather.backend.model.Event;
import com.gather.backend.repository.RegistrationRepository;

import org.springframework.stereotype.Service;

@Service
public class TicketService {

    private final RegistrationRepository registrationRepository;

    public TicketService(RegistrationRepository registrationRepository) {
        this.registrationRepository = registrationRepository;
    }

    public RegistrationResponse retrieveTicket(
            String ticketCode,
            String email,
            String mobile) {

        Registration registration = registrationRepository
                .findByTicketCode(ticketCode.trim())
                .orElseThrow(() -> new RuntimeException("Ticket not found."));

        boolean emailMatches = email != null
                && !email.isBlank()
                && registration.getEmail()
                        .equalsIgnoreCase(email.trim());

        boolean mobileMatches = mobile != null
                && !mobile.isBlank()
                && registration.getMobile().equals(mobile.trim());

        if (!emailMatches && !mobileMatches) {
            throw new RuntimeException("Ticket not found.");
        }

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
}
