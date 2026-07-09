package com.minha.erp.controller;

import com.minha.erp.dto.notices.NoticeRequest;
import com.minha.erp.dto.notices.NoticeResponse;
import com.minha.erp.entity.Notice;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.NoticeRepository;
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
@RequestMapping("/notices")
@Tag(name = "Notice Board", description = "Announcements board APIs")
public class NoticeController {

    private final NoticeRepository noticeRepository;
    private final AuditService auditService;

    public NoticeController(NoticeRepository noticeRepository, AuditService auditService) {
        this.noticeRepository = noticeRepository;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List all notices posted")
    public ResponseEntity<List<NoticeResponse>> list() {
        List<NoticeResponse> list = noticeRepository.findAllByOrderByPostedOnDesc().stream()
            .map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Post a new announcement (Admin only)")
    public ResponseEntity<NoticeResponse> create(@Valid @RequestBody NoticeRequest request, Authentication auth) {
        Notice notice = new Notice(
            request.title(),
            request.body(),
            request.category(),
            LocalDate.now(),
            request.audience()
        );
        Notice saved = noticeRepository.save(notice);
        auditService.log(auth.getName(), "NOTICE_CREATE", "Notice", saved.getId().toString(), saved.getTitle(), null);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete an announcement (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        Notice notice = noticeRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Notice not found: " + id));
        noticeRepository.delete(notice);
        auditService.log(auth.getName(), "NOTICE_DELETE", "Notice", id.toString(), notice.getTitle(), null);
        return ResponseEntity.noContent().build();
    }

    private NoticeResponse toResponse(Notice notice) {
        return new NoticeResponse(
            notice.getId().toString(),
            notice.getTitle(),
            notice.getBody(),
            notice.getCategory(),
            notice.getPostedOn().toString(),
            notice.getAudience()
        );
    }
}
