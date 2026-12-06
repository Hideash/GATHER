
package com.gather.backend.service;

import com.gather.backend.dto.EventResponse;
import com.gather.backend.model.Event;
import com.gather.backend.repository.EventRepository;
import com.gather.backend.repository.RegistrationRepository;
import com.gather.backend.service.AuditLogService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;
import java.time.ZoneId;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;
    private final AuditLogService auditLogService;

    private static final List<String> ACTIVE_STATUSES = List.of("CONFIRMED", "CHECKED_IN");

    public EventService(
            EventRepository eventRepository,
            RegistrationRepository registrationRepository,
            AuditLogService auditLogService) {

        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
        this.auditLogService = auditLogService;
    }

    public List<EventResponse> getPublishedEvents() {

        LocalDateTime now = LocalDateTime.now(
                ZoneId.of("Asia/Manila"));

        return eventRepository.findAll()
                .stream()
                .filter(event -> "PUBLISHED".equals(event.getStatus()))
                .filter(event -> event.getEndDateTime() != null
                        && event.getEndDateTime().isAfter(now))
                .map(this::convertToResponse)
                .toList();
    }

    public List<EventResponse> getAllEvents() {
        return eventRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public Optional<EventResponse> getEventById(Long id) {
        return eventRepository.findById(id)
                .map(this::convertToResponse);
    }

    public Event createEvent(Event event) {

        if (event.getStartDateTime() == null || event.getEndDateTime() == null) {
            throw new RuntimeException("Event start and end dates are required.");
        }

        if (!event.getEndDateTime().isAfter(event.getStartDateTime())) {
            throw new RuntimeException("Event end date must be after its start date.");
        }

        if (event.getCapacity() == null || event.getCapacity() < 2) {
            throw new RuntimeException("Event capacity must be at least 2.");
        }

        Event savedEvent = eventRepository.save(event);

        auditLogService.logAction(
                "EVENT_CREATED",
                "Created event: " + savedEvent.getTitle()
                        + " | Event ID: " + savedEvent.getId());

        return savedEvent;
    }

    public Optional<Event> updateEvent(Long id, Event updatedEvent) {

        if (updatedEvent.getStartDateTime() == null || updatedEvent.getEndDateTime() == null) {
            throw new RuntimeException("Event start and end dates are required.");
        }

        if (!updatedEvent.getEndDateTime().isAfter(updatedEvent.getStartDateTime())) {
            throw new RuntimeException("Event end date must be after its start date.");
        }

        if (updatedEvent.getCapacity() == null || updatedEvent.getCapacity() < 2) {
            throw new RuntimeException("Event capacity must be at least 2.");
        }

        return eventRepository.findById(id)
                .map(existingEvent -> {

                    long registeredCount = registrationRepository.countByEventIdAndStatusIn(
                            id,
                            List.of("CONFIRMED", "CHECKED_IN"));

                    if (updatedEvent.getCapacity() < registeredCount) {
                        throw new RuntimeException(
                                "Capacity cannot be lower than the number of confirmed registrations.");
                    }

                    existingEvent.setTitle(updatedEvent.getTitle());
                    existingEvent.setDescription(updatedEvent.getDescription());
                    existingEvent.setVenue(updatedEvent.getVenue());
                    existingEvent.setStartDateTime(updatedEvent.getStartDateTime());
                    existingEvent.setEndDateTime(updatedEvent.getEndDateTime());
                    existingEvent.setCapacity(updatedEvent.getCapacity());
                    existingEvent.setStatus(updatedEvent.getStatus());

                    Event savedEvent = eventRepository.save(existingEvent);

                    auditLogService.logAction(
                            "EVENT_UPDATED",
                            "Updated event: " + savedEvent.getTitle()
                                    + " | Event ID: " + savedEvent.getId());

                    return savedEvent;
                });
    }

    public boolean eventExists(Long id) {
        return eventRepository.existsById(id);
    }

    private EventResponse convertToResponse(Event event) {

        long registeredCount = registrationRepository.countByEventIdAndStatusIn(
                event.getId(),
                ACTIVE_STATUSES);

        int availableSlots = Math.max(
                0,
                event.getCapacity() - (int) registeredCount);

        EventResponse response = new EventResponse();

        response.setId(event.getId());
        response.setTitle(event.getTitle());
        response.setDescription(event.getDescription());
        response.setVenue(event.getVenue());

        response.setStartDateTime(event.getStartDateTime());
        response.setEndDateTime(event.getEndDateTime());

        response.setCapacity(event.getCapacity());
        response.setRegisteredCount(registeredCount);
        response.setAvailableSlots(availableSlots);

        response.setStatus(event.getStatus());

        if (!"PUBLISHED".equals(event.getStatus())) {
            response.setAvailability("CLOSED");
        } else if (availableSlots == 0) {
            response.setAvailability("FULL");
        } else {
            response.setAvailability("AVAILABLE");
        }

        return response;
    }
}
