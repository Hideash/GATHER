package com.gather.backend.repository;

import com.gather.backend.model.Registration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import java.util.Collection;
import java.util.List;

@Repository
public interface RegistrationRepository
                extends JpaRepository<Registration, Long> {

        boolean existsByEventIdAndEmailIgnoreCaseAndStatusIn(
                        Long eventId,
                        String email,
                        Collection<String> statuses);

        long countByEventIdAndStatusIn(
                        Long eventId,
                        Collection<String> statuses);

        java.util.Optional<Registration> findByTicketCode(
                        String ticketCode);

        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("SELECT r FROM Registration r WHERE r.ticketCode = :ticketCode")
        Optional<Registration> findByTicketCodeWithLock(
                        @Param("ticketCode") String ticketCode);

        java.util.Optional<Registration> findFirstByEventIdAndStatusOrderByRegisteredAtAsc(
                        Long eventId,
                        String status);

        List<Registration> findByEventId(Long eventId);

        List<Registration> findByEventIdAndFullNameContainingIgnoreCase(
                        Long eventId,
                        String fullName);

        List<Registration> findByEventIdAndTicketCodeContainingIgnoreCase(
                        Long eventId,
                        String ticketCode);
}
