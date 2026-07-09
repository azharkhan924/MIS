package com.minha.erp.controller;

import com.minha.erp.dto.marks.EnterMarksRequest;
import com.minha.erp.dto.marks.ReportCardResponse;
import com.minha.erp.dto.marks.SubjectRosterResponse;
import com.minha.erp.service.MarkService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/marks")
@Tag(name = "Marks", description = "Enter marks and generate report cards")
public class MarkController {

    private final MarkService markService;

    public MarkController(MarkService markService) {
        this.markService = markService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Bulk-enter marks for one subject across a roster (upserts per student)")
    public ResponseEntity<SubjectRosterResponse> enterMarks(@Valid @RequestBody EnterMarksRequest request, Authentication auth) {
        return ResponseEntity.ok(markService.enterMarks(request, auth.getName()));
    }

    @GetMapping("/roster")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Get a section's mark-entry roster for one exam + subject")
    public ResponseEntity<SubjectRosterResponse> roster(
        @RequestParam String examId, @RequestParam String subjectId, @RequestParam String sectionId
    ) {
        return ResponseEntity.ok(markService.getSubjectRosterForSection(examId, subjectId, sectionId));
    }

    @GetMapping("/report-card/{studentId}/{examId}")
    @Operation(summary = "Get a student's report card for one exam (self, guardian, teacher, or admin)")
    public ResponseEntity<ReportCardResponse> reportCard(
        @PathVariable UUID studentId, @PathVariable UUID examId, Authentication auth
    ) {
        return ResponseEntity.ok(markService.getReportCard(studentId, examId, auth.getName()));
    }
}
