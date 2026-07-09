package com.minha.erp.controller;

import com.minha.erp.dto.leave.LeaveRequestDto;
import com.minha.erp.dto.leave.LeaveResponse;
import com.minha.erp.entity.LeaveRequest;
import com.minha.erp.entity.Teacher;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.LeaveRequestRepository;
import com.minha.erp.repository.TeacherRepository;
import com.minha.erp.service.AuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/leave")
@Tag(name = "Leave Requests", description = "Teacher leave application management APIs")
@Transactional(readOnly = true)
public class LeaveController {

    private final LeaveRequestRepository leaveRequestRepository;
    private final TeacherRepository teacherRepository;
    private final AuditService auditService;

    public LeaveController(
        LeaveRequestRepository leaveRequestRepository,
        TeacherRepository teacherRepository,
        AuditService auditService
    ) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.teacherRepository = teacherRepository;
        this.auditService = auditService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all leave applications submitted by all teachers (Admin only)")
    public ResponseEntity<List<LeaveResponse>> listAll() {
        List<LeaveResponse> list = leaveRequestRepository.findAllByOrderByStartDateDesc().stream()
            .map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/teacher/{teacherId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "List leave applications submitted by a specific teacher")
    public ResponseEntity<List<LeaveResponse>> getByTeacher(@PathVariable UUID teacherId) {
        List<LeaveResponse> list = leaveRequestRepository.findByTeacher_IdOrderByStartDateDesc(teacherId)
            .stream().map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "List leave applications submitted by the logged-in teacher")
    public ResponseEntity<List<LeaveResponse>> getMyLeaves(Authentication auth) {
        Teacher teacher = teacherRepository.findByUser_UsernameIgnoreCase(auth.getName())
            .orElseThrow(() -> new ResourceNotFoundException("Teacher profile not found for user: " + auth.getName()));
        List<LeaveResponse> list = leaveRequestRepository.findByTeacher_IdOrderByStartDateDesc(teacher.getId())
            .stream().map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasRole('TEACHER')")
    @Transactional
    @Operation(summary = "Submit a new leave application (Teacher only)")
    public ResponseEntity<LeaveResponse> create(@Valid @RequestBody LeaveRequestDto request, Authentication auth) {
        Teacher teacher = teacherRepository.findByUser_UsernameIgnoreCase(auth.getName())
            .orElseThrow(() -> new ResourceNotFoundException("Teacher profile not found for user: " + auth.getName()));

        LeaveRequest leave = new LeaveRequest(
            teacher,
            LocalDate.parse(request.startDate()),
            LocalDate.parse(request.endDate()),
            request.reason(),
            "PENDING"
        );
        LeaveRequest saved = leaveRequestRepository.save(leave);
        auditService.log(auth.getName(), "LEAVE_APPLY", "LeaveRequest", saved.getId().toString(), saved.getReason(), null);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    @Operation(summary = "Approve or reject a teacher's leave request (Admin only)")
    public ResponseEntity<LeaveResponse> updateStatus(
        @PathVariable UUID id,
        @RequestParam String status,
        Authentication auth
    ) {
        LeaveRequest leave = leaveRequestRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Leave request not found: " + id));

        leave.setStatus(status.toUpperCase());
        LeaveRequest saved = leaveRequestRepository.save(leave);
        auditService.log(auth.getName(), "LEAVE_STATUS", "LeaveRequest", id.toString(), "Status: " + saved.getStatus(), null);
        return ResponseEntity.ok(toResponse(saved));
    }

    private LeaveResponse toResponse(LeaveRequest request) {
        return new LeaveResponse(
            request.getId().toString(),
            request.getTeacher().getId().toString(),
            request.getTeacher().getUser().getFullName(),
            request.getStartDate().toString(),
            request.getEndDate().toString(),
            request.getReason(),
            request.getStatus()
        );
    }
}
