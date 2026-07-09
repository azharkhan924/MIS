package com.minha.erp.controller;

import com.minha.erp.dto.marks.ExamRequest;
import com.minha.erp.dto.marks.ExamResponse;
import com.minha.erp.service.ExamService;
import com.minha.erp.service.MarkService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/exams")
@Tag(name = "Exams", description = "Create exams and publish results")
public class ExamController {

    private final ExamService examService;
    private final MarkService markService;

    public ExamController(ExamService examService, MarkService markService) {
        this.examService = examService;
        this.markService = markService;
    }

    @GetMapping
    @Operation(summary = "List exams, optionally filtered by grade")
    public ResponseEntity<List<ExamResponse>> list(@RequestParam(required = false) String grade) {
        return ResponseEntity.ok(examService.list(grade));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new exam (Admin only)")
    public ResponseEntity<ExamResponse> create(@Valid @RequestBody ExamRequest request, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(examService.create(request, auth.getName()));
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Publish an exam's results — makes report cards visible to students/parents")
    public ResponseEntity<ExamResponse> publish(@PathVariable UUID id, Authentication auth) {
        return ResponseEntity.ok(markService.publishExam(id, auth.getName()));
    }
}
