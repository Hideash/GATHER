
package com.gather.backend.controller;

import com.gather.backend.model.Registration;
import com.gather.backend.service.AttendeeService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "http://localhost:5173")
public class AttendeeController {

    private final AttendeeService attendeeService;

    public AttendeeController(AttendeeService attendeeService) {
        this.attendeeService = attendeeService;
    }

    @GetMapping("/{eventId}/attendees")
    public ResponseEntity<List<Registration>> getAttendees(
            @PathVariable Long eventId,
            @RequestParam(required = false) String search) {

        List<Registration> attendees;

        if (search == null || search.isBlank()) {
            attendees = attendeeService.getAttendees(eventId);
        } else {
            attendees = attendeeService.searchAttendees(
                    eventId,
                    search);
        }

        return ResponseEntity.ok(attendees);
    }

    @GetMapping("/{eventId}/attendees/export")
    public ResponseEntity<byte[]> exportAttendees(
            @PathVariable Long eventId) {

        List<Registration> attendees = attendeeService.getAttendees(eventId);

        StringBuilder csv = new StringBuilder();

        csv.append("Full Name,Email,Mobile,Ticket Code,Status,Registered At\n");

        for (Registration attendee : attendees) {
            csv.append(escapeCsv(attendee.getFullName())).append(",");
            csv.append(escapeCsv(attendee.getEmail())).append(",");
            csv.append(escapeCsv(attendee.getMobile())).append(",");
            csv.append(escapeCsv(attendee.getTicketCode())).append(",");
            csv.append(escapeCsv(attendee.getStatus())).append(",");
            csv.append(escapeCsv(
                    attendee.getRegisteredAt() == null
                            ? ""
                            : attendee.getRegisteredAt().toString()))
                    .append("\n");
        }

        byte[] csvBytes = csv.toString()
                .getBytes(StandardCharsets.UTF_8);

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"gather-attendees-event-"
                                + eventId + ".csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvBytes);
    }

    private String escapeCsv(String value) {
        if (value == null) {
            return "";
        }

        String escaped = value.replace("\"", "\"\"");

        return "\"" + escaped + "\"";
    }
}
