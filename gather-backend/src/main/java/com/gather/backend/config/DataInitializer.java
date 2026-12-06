
package com.gather.backend.config;

import com.gather.backend.model.Event;
import com.gather.backend.repository.EventRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initializeEvents(EventRepository eventRepository) {
        return args -> {

            if (eventRepository.count() == 0) {

                Event meetup = new Event();
                meetup.setTitle("Cebu Dev Meetup 2026");
                meetup.setDescription(
                        "Connect with developers, share ideas, and explore technology.");
                meetup.setVenue(
                        "Ayala Center Cebu, Function Room 2");
                meetup.setStartDateTime(
                        LocalDateTime.of(2026, 12, 20, 9, 0));
                meetup.setEndDateTime(
                        LocalDateTime.of(2026, 12, 20, 17, 0));
                meetup.setCapacity(30);
                meetup.setStatus("PUBLISHED");

                eventRepository.save(meetup);

                Event workshop = new Event();
                workshop.setTitle("Cebu Tech Workshop 2026");
                workshop.setDescription(
                        "A hands-on workshop exploring modern web development.");
                workshop.setVenue("Cebu City");
                workshop.setStartDateTime(
                        LocalDateTime.of(2026, 12, 22, 13, 0));
                workshop.setEndDateTime(
                        LocalDateTime.of(2026, 12, 22, 17, 0));
                workshop.setCapacity(20);
                workshop.setStatus("PUBLISHED");

                eventRepository.save(workshop);

                System.out.println("GATHER demo events initialized!");
            }
        };
    }
}
