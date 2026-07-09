package com.minha.erp.controller;

import com.minha.erp.dto.certificate.CertificateRequest;
import com.minha.erp.dto.certificate.CertificateResponse;
import com.minha.erp.entity.Certificate;
import com.minha.erp.entity.Student;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.CertificateRepository;
import com.minha.erp.repository.StudentRepository;
import com.minha.erp.service.AuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/certificates")
@Tag(name = "Certificates", description = "Student academic/co-curricular certificates issuance APIs")
public class CertificateController {

    private final CertificateRepository certificateRepository;
    private final StudentRepository studentRepository;
    private final AuditService auditService;

    public CertificateController(
        CertificateRepository certificateRepository,
        StudentRepository studentRepository,
        AuditService auditService
    ) {
        this.certificateRepository = certificateRepository;
        this.studentRepository = studentRepository;
        this.auditService = auditService;
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "List certificates issued to a specific student")
    public ResponseEntity<List<CertificateResponse>> getByStudent(@PathVariable UUID studentId) {
        List<CertificateResponse> list = certificateRepository.findByStudent_IdOrderByIssueDateDesc(studentId)
            .stream().map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Issue a new certificate to a student (Admin only)")
    public ResponseEntity<CertificateResponse> create(@Valid @RequestBody CertificateRequest request, Authentication auth) {
        Student student = studentRepository.findById(UUID.fromString(request.studentId()))
            .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + request.studentId()));

        Certificate certificate = new Certificate(
            student,
            request.title(),
            LocalDate.parse(request.issueDate()),
            request.description()
        );
        Certificate saved = certificateRepository.save(certificate);
        auditService.log(auth.getName(), "CERTIFICATE_CREATE", "Certificate", saved.getId().toString(), saved.getTitle(), null);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Revoke/delete an issued certificate (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        Certificate certificate = certificateRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Certificate not found: " + id));
        certificateRepository.delete(certificate);
        auditService.log(auth.getName(), "CERTIFICATE_DELETE", "Certificate", id.toString(), certificate.getTitle(), null);
        return ResponseEntity.noContent().build();
    }

    private CertificateResponse toResponse(Certificate cert) {
        return new CertificateResponse(
            cert.getId().toString(),
            cert.getStudent().getId().toString(),
            cert.getStudent().getFullName(),
            cert.getTitle(),
            cert.getIssueDate().toString(),
            cert.getDescription()
        );
    }
}
