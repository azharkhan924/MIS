package com.minha.erp.controller;

import com.minha.erp.dto.common.AnalyticsResponse;
import com.minha.erp.entity.ComplaintStatus;
import com.minha.erp.entity.FeeInvoice;
import com.minha.erp.entity.FeeStatus;
import com.minha.erp.repository.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/analytics")
@Tag(name = "Analytics", description = "System metrics and analytics summaries (Admin only)")
@PreAuthorize("hasRole('ADMIN')")
public class AnalyticsController {

    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final SectionRepository sectionRepository;
    private final ComplaintRepository complaintRepository;
    private final FeeInvoiceRepository feeInvoiceRepository;

    public AnalyticsController(
        StudentRepository studentRepository,
        TeacherRepository teacherRepository,
        SchoolClassRepository schoolClassRepository,
        SectionRepository sectionRepository,
        ComplaintRepository complaintRepository,
        FeeInvoiceRepository feeInvoiceRepository
    ) {
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.sectionRepository = sectionRepository;
        this.complaintRepository = complaintRepository;
        this.feeInvoiceRepository = feeInvoiceRepository;
    }

    @GetMapping
    @Operation(summary = "Get a high-level summary of school analytics")
    public ResponseEntity<AnalyticsResponse> getSummary() {
        long totalStudents = studentRepository.count();
        long totalTeachers = teacherRepository.count();
        long totalClasses = schoolClassRepository.count();
        long totalSections = sectionRepository.count();
        long openComplaints = complaintRepository.countByStatusIn(List.of(ComplaintStatus.OPEN, ComplaintStatus.ASSIGNED));

        List<FeeInvoice> invoices = feeInvoiceRepository.findAll();
        double totalFeesTarget = invoices.stream().mapToDouble(FeeInvoice::getAmount).sum();
        double totalFeesCollected = invoices.stream()
            .filter(f -> f.getStatus() == FeeStatus.PAID)
            .mapToDouble(FeeInvoice::getAmount)
            .sum();

        return ResponseEntity.ok(new AnalyticsResponse(
            totalStudents,
            totalTeachers,
            totalClasses,
            totalSections,
            openComplaints,
            totalFeesTarget,
            totalFeesCollected
        ));
    }
}
