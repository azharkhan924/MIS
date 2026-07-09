package com.minha.erp.controller;

import com.minha.erp.dto.complaints.ComplaintRequest;
import com.minha.erp.dto.complaints.ComplaintResponse;
import com.minha.erp.dto.complaints.UpdateComplaintStatusRequest;
import com.minha.erp.service.ComplaintService;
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
@RequestMapping("/complaints")
@Tag(name = "Complaints", description = "Submit and track complaints — students, parents, teachers, and admins")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    @Operation(summary = "Submit a complaint (any authenticated role)")
    public ResponseEntity<ComplaintResponse> submit(@Valid @RequestBody ComplaintRequest request, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(complaintService.submit(request, auth.getName()));
    }

    @GetMapping("/mine")
    @Operation(summary = "List complaints raised by the current user")
    public ResponseEntity<List<ComplaintResponse>> mine(Authentication auth) {
        return ResponseEntity.ok(complaintService.listMine(auth.getName()));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "List every complaint in the system (Admin/Teacher only)")
    public ResponseEntity<List<ComplaintResponse>> listAll() {
        return ResponseEntity.ok(complaintService.listAll());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Update a complaint's status and resolution notes (Admin/Teacher only)")
    public ResponseEntity<ComplaintResponse> updateStatus(
        @PathVariable UUID id, @Valid @RequestBody UpdateComplaintStatusRequest request, Authentication auth
    ) {
        return ResponseEntity.ok(complaintService.updateStatus(id, request, auth.getName()));
    }
}
