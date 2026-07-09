package com.minha.erp.controller;

import com.minha.erp.dto.attendance.MarkAttendanceRequest;
import com.minha.erp.dto.attendance.SectionAttendanceResponse;
import com.minha.erp.dto.attendance.StudentAttendanceSummaryResponse;
import com.minha.erp.service.AttendanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/attendance")
@Tag(name = "Attendance", description = "Mark and view attendance — the automation trigger point for absent/low-attendance alerts")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PostMapping("/mark")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Submit attendance for a section on a given date (upserts per student)")
    public ResponseEntity<SectionAttendanceResponse> mark(@Valid @RequestBody MarkAttendanceRequest request, Authentication auth) {
        return ResponseEntity.ok(attendanceService.markAttendance(request, auth.getName()));
    }

    @GetMapping("/section/{sectionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "View a section's attendance roster for a given date")
    public ResponseEntity<SectionAttendanceResponse> sectionAttendance(
        @PathVariable String sectionId,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(attendanceService.getSectionAttendance(sectionId, date.toString()));
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "View a student's attendance history + summary (self, guardian, teacher, or admin)")
    public ResponseEntity<StudentAttendanceSummaryResponse> studentAttendance(
        @PathVariable UUID studentId,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
        Authentication auth
    ) {
        LocalDate effectiveFrom = from != null ? from : LocalDate.now().minusMonths(6);
        LocalDate effectiveTo = to != null ? to : LocalDate.now();
        return ResponseEntity.ok(attendanceService.getStudentAttendance(studentId, effectiveFrom, effectiveTo, auth.getName()));
    }
}
