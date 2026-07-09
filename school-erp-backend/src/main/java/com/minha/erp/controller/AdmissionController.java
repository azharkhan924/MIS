package com.minha.erp.controller;

import com.minha.erp.dto.student.StudentResponse;
import com.minha.erp.entity.Student;
import com.minha.erp.entity.StudentStatus;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.mapper.StudentMapper;
import com.minha.erp.repository.StudentRepository;
import com.minha.erp.service.AuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/admissions")
@Tag(name = "Admissions", description = "Student admission applications management (Admin only)")
@PreAuthorize("hasRole('ADMIN')")
public class AdmissionController {

    private final StudentRepository studentRepository;
    private final AuditService auditService;

    public AdmissionController(StudentRepository studentRepository, AuditService auditService) {
        this.studentRepository = studentRepository;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List all pending student admission applications")
    public ResponseEntity<List<StudentResponse>> listPending() {
        List<StudentResponse> pending = studentRepository.findByStatus(StudentStatus.PENDING).stream()
            .map(StudentMapper::toResponse).toList();
        return ResponseEntity.ok(pending);
    }

    @PostMapping("/{id}/approve")
    @Operation(summary = "Approve a pending admission application (marks student ACTIVE)")
    public ResponseEntity<StudentResponse> approve(@PathVariable UUID id, Authentication auth) {
        Student student = studentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + id));

        student.setStatus(StudentStatus.ACTIVE);
        Student saved = studentRepository.save(student);

        auditService.log(auth.getName(), "ADMISSION_APPROVE", "Student", saved.getId().toString(), saved.getAdmissionNo(), null);
        return ResponseEntity.ok(StudentMapper.toResponse(saved));
    }

    @PostMapping("/{id}/reject")
    @Operation(summary = "Reject a pending admission application (removes student record)")
    public ResponseEntity<Void> reject(@PathVariable UUID id, Authentication auth) {
        Student student = studentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + id));

        studentRepository.delete(student);
        auditService.log(auth.getName(), "ADMISSION_REJECT", "Student", id.toString(), student.getAdmissionNo(), null);
        return ResponseEntity.noContent().build();
    }
}
