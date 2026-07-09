package com.minha.erp.repository;

import com.minha.erp.entity.FeeInvoice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface FeeInvoiceRepository extends JpaRepository<FeeInvoice, UUID> {
    List<FeeInvoice> findByStudent_IdOrderByDueDateDesc(UUID studentId);
    List<FeeInvoice> findAllByOrderByDueDateDesc();
}
