package com.gather.backend.service;

import com.gather.backend.model.AuditLog;
import com.gather.backend.repository.AuditLogRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void logAction(String action, String details) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        String username = "SYSTEM";

        if (authentication != null
                && authentication.isAuthenticated()
                && authentication.getName() != null) {
            username = authentication.getName();
        }

        AuditLog auditLog = new AuditLog();

        auditLog.setUsername(username);
        auditLog.setAction(action);
        auditLog.setDetails(details);
        auditLog.setTimestamp(LocalDateTime.now());

        auditLogRepository.save(auditLog);
    }
}
