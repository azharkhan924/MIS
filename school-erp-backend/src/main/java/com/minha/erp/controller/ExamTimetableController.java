package com.minha.erp.controller;

import com.minha.erp.dto.exam.ExamTimetableRequest;
import com.minha.erp.dto.exam.ExamTimetableResponse;
import com.minha.erp.entity.Exam;
import com.minha.erp.entity.ExamTimetableEntry;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.ExamRepository;
import com.minha.erp.repository.ExamTimetableEntryRepository;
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
@RequestMapping("/exam-timetable")
@Tag(name = "Exam Timetable", description = "Exam schedule timetable management APIs")
public class ExamTimetableController {

    private final ExamTimetableEntryRepository examTimetableEntryRepository;
    private final ExamRepository examRepository;
    private final AuditService auditService;

    public ExamTimetableController(
        ExamTimetableEntryRepository examTimetableEntryRepository,
        ExamRepository examRepository,
        AuditService auditService
    ) {
        this.examTimetableEntryRepository = examTimetableEntryRepository;
        this.examRepository = examRepository;
        this.auditService = auditService;
    }

    @GetMapping("/exam/{examId}")
    @Operation(summary = "List timetable entries for a specific exam")
    public ResponseEntity<List<ExamTimetableResponse>> getByExam(@PathVariable UUID examId) {
        List<ExamTimetableResponse> list = examTimetableEntryRepository.findByExam_IdOrderByExamDateAsc(examId).stream()
            .map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add a new schedule entry to the exam timetable (Admin only)")
    public ResponseEntity<ExamTimetableResponse> create(@Valid @RequestBody ExamTimetableRequest request, Authentication auth) {
        Exam exam = examRepository.findById(UUID.fromString(request.examId()))
            .orElseThrow(() -> new ResourceNotFoundException("Exam not found: " + request.examId()));

        ExamTimetableEntry entry = new ExamTimetableEntry(
            exam,
            request.subject(),
            LocalDate.parse(request.examDate()),
            request.time(),
            request.room()
        );
        ExamTimetableEntry saved = examTimetableEntryRepository.save(entry);
        auditService.log(auth.getName(), "EXAM_TIMETABLE_CREATE", "ExamTimetableEntry", saved.getId().toString(), saved.getSubject(), null);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a schedule entry from the exam timetable (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        ExamTimetableEntry entry = examTimetableEntryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Exam timetable entry not found: " + id));
        examTimetableEntryRepository.delete(entry);
        auditService.log(auth.getName(), "EXAM_TIMETABLE_DELETE", "ExamTimetableEntry", id.toString(), entry.getSubject(), null);
        return ResponseEntity.noContent().build();
    }

    private ExamTimetableResponse toResponse(ExamTimetableEntry entry) {
        return new ExamTimetableResponse(
            entry.getId().toString(),
            entry.getExam().getId().toString(),
            entry.getExam().getName(),
            entry.getSubject(),
            entry.getExamDate().toString(),
            entry.getTime(),
            entry.getRoom()
        );
    }
}
