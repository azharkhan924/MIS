package com.minha.erp.repository;

import com.minha.erp.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
    java.util.List<com.minha.erp.entity.AuditLog> findAllByOrderByCreatedAtDesc();
}
