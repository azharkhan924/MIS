package com.minha.erp.controller;

import com.minha.erp.dto.homework.HomeworkRequest;
import com.minha.erp.dto.homework.HomeworkResponse;
import com.minha.erp.entity.Homework;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.HomeworkRepository;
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
@RequestMapping("/homework")
@Tag(name = "Homework", description = "Classroom homework management APIs")
public class HomeworkController {

    private final HomeworkRepository homeworkRepository;
    private final AuditService auditService;

    public HomeworkController(HomeworkRepository homeworkRepository, AuditService auditService) {
        this.homeworkRepository = homeworkRepository;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List all homework assignments")
    public ResponseEntity<List<HomeworkResponse>> list() {
        List<HomeworkResponse> list = homeworkRepository.findAllByOrderByDueDateAsc().stream()
            .map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/grade/{grade}")
    @Operation(summary = "List homework assignments for a specific grade")
    public ResponseEntity<List<HomeworkResponse>> listByGrade(@PathVariable String grade) {
        List<HomeworkResponse> list = homeworkRepository.findByGradeOrderByDueDateAsc(grade).stream()
            .map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "Assign new homework (Teacher/Admin only)")
    public ResponseEntity<HomeworkResponse> create(@Valid @RequestBody HomeworkRequest request, Authentication auth) {
        Homework homework = new Homework(
            request.subject(),
            request.title(),
            LocalDate.parse(request.dueDate()),
            request.grade(),
            request.status()
        );
        Homework saved = homeworkRepository.save(homework);
        auditService.log(auth.getName(), "HOMEWORK_CREATE", "Homework", saved.getId().toString(), saved.getTitle(), null);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "Delete a homework assignment (Teacher/Admin only)")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        Homework homework = homeworkRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Homework not found: " + id));
        homeworkRepository.delete(homework);
        auditService.log(auth.getName(), "HOMEWORK_DELETE", "Homework", id.toString(), homework.getTitle(), null);
        return ResponseEntity.noContent().build();
    }

    private HomeworkResponse toResponse(Homework homework) {
        return new HomeworkResponse(
            homework.getId().toString(),
            homework.getSubject(),
            homework.getTitle(),
            homework.getDueDate().toString(),
            homework.getGrade(),
            homework.getStatus()
        );
    }
}
