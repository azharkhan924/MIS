package com.minha.erp.repository;

import com.minha.erp.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ComplaintRepository extends JpaRepository<Complaint, UUID> {
    List<Complaint> findByRaisedBy_IdOrderByCreatedAtDesc(UUID userId);
    List<Complaint> findAllByOrderByCreatedAtDesc();
    long countByStatusIn(java.util.List<com.minha.erp.entity.ComplaintStatus> statuses);
}
