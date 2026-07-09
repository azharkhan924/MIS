package com.minha.erp.service;

import com.minha.erp.entity.AuditLog;
import com.minha.erp.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void log(String actorUsername, String action, String entityType, String entityId, String details, String ipAddress) {
        auditLogRepository.save(new AuditLog(actorUsername, action, entityType, entityId, details, ipAddress));
    }
}
