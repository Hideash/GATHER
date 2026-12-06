
package com.gather.backend.service;

import com.gather.backend.model.Registration;
import com.gather.backend.repository.RegistrationRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AttendeeService {

    private final RegistrationRepository registrationRepository;

    public AttendeeService(
            RegistrationRepository registrationRepository) {
        this.registrationRepository = registrationRepository;
    }

    public List<Registration> getAttendees(Long eventId) {

        List<Registration> attendees = registrationRepository.findByEventId(eventId);

        List<Registration> waitlisted = attendees.stream()
                .filter(attendee -> "WAITLISTED".equals(attendee.getStatus()))
                .sorted(java.util.Comparator.comparing(
                        Registration::getRegisteredAt))
                .toList();

        for (int i = 0; i < waitlisted.size(); i++) {
            waitlisted.get(i).setWaitlistPosition(i + 1);
        }

        return attendees;
    }

    public List<Registration> searchAttendees(
            Long eventId,
            String search) {

        if (search == null || search.isBlank()) {
            return getAttendees(eventId);
        }

        String keyword = search.trim();

        List<Registration> nameMatches = registrationRepository
                .findByEventIdAndFullNameContainingIgnoreCase(
                        eventId, keyword);

        List<Registration> ticketMatches = registrationRepository
                .findByEventIdAndTicketCodeContainingIgnoreCase(
                        eventId, keyword);

        return java.util.stream.Stream
                .concat(nameMatches.stream(), ticketMatches.stream())
                .distinct()
                .toList();
    }

}
