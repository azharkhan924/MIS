package com.minha.erp.controller;

import com.minha.erp.dto.timetable.TimetableRequest;
import com.minha.erp.dto.timetable.TimetableResponse;
import com.minha.erp.entity.Section;
import com.minha.erp.entity.Teacher;
import com.minha.erp.entity.TimetableEntry;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.SectionRepository;
import com.minha.erp.repository.TeacherRepository;
import com.minha.erp.repository.TimetableEntryRepository;
import com.minha.erp.service.AuditService;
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
@RequestMapping("/timetable")
@Tag(name = "Timetable", description = "Class schedule timetable management APIs")
public class TimetableController {

    private final TimetableEntryRepository timetableEntryRepository;
    private final SectionRepository sectionRepository;
    private final TeacherRepository teacherRepository;
    private final AuditService auditService;

    public TimetableController(
        TimetableEntryRepository timetableEntryRepository,
        SectionRepository sectionRepository,
        TeacherRepository teacherRepository,
        AuditService auditService
    ) {
        this.timetableEntryRepository = timetableEntryRepository;
        this.sectionRepository = sectionRepository;
        this.teacherRepository = teacherRepository;
        this.auditService = auditService;
    }

    @GetMapping("/section/{sectionId}")
    @Operation(summary = "List timetable entries for a class section")
    public ResponseEntity<List<TimetableResponse>> getBySection(@PathVariable UUID sectionId) {
        List<TimetableResponse> list = timetableEntryRepository.findBySection_Id(sectionId).stream()
            .map(this::toResponse).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add a new schedule entry to the timetable (Admin only)")
    public ResponseEntity<TimetableResponse> create(@Valid @RequestBody TimetableRequest request, Authentication auth) {
        Section section = sectionRepository.findById(UUID.fromString(request.sectionId()))
            .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + request.sectionId()));

        TimetableEntry entry = new TimetableEntry(
            request.dayOfWeek(),
            request.time(),
            request.subject(),
            section,
            request.room()
        );
        resolveTeacher(request, entry);
        TimetableEntry saved = timetableEntryRepository.save(entry);
        auditService.log(auth.getName(), "TIMETABLE_CREATE", "TimetableEntry", saved.getId().toString(), saved.getSubject(), null);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @org.springframework.transaction.annotation.Transactional
    @Operation(summary = "Update a schedule entry in the timetable (Admin only)")
    public ResponseEntity<TimetableResponse> update(
        @PathVariable UUID id,
        @Valid @RequestBody TimetableRequest request,
        Authentication auth
    ) {
        TimetableEntry entry = timetableEntryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Timetable entry not found: " + id));

        Section section = sectionRepository.findById(UUID.fromString(request.sectionId()))
            .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + request.sectionId()));

        entry.setDayOfWeek(request.dayOfWeek());
        entry.setTime(request.time());
        entry.setSubject(request.subject());
        entry.setSection(section);
        entry.setRoom(request.room());
        resolveTeacher(request, entry);

        TimetableEntry saved = timetableEntryRepository.save(entry);
        auditService.log(auth.getName(), "TIMETABLE_UPDATE", "TimetableEntry", saved.getId().toString(), saved.getSubject(), null);
        return ResponseEntity.ok(toResponse(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a schedule entry from the timetable (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        TimetableEntry entry = timetableEntryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Timetable entry not found: " + id));
        timetableEntryRepository.delete(entry);
        auditService.log(auth.getName(), "TIMETABLE_DELETE", "TimetableEntry", id.toString(), entry.getSubject(), null);
        return ResponseEntity.noContent().build();
    }

    private void resolveTeacher(TimetableRequest request, TimetableEntry entry) {
        if (request.teacherId() != null && !request.teacherId().isBlank()) {
            Teacher teacher = teacherRepository.findById(UUID.fromString(request.teacherId()))
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + request.teacherId()));
            entry.setTeacher(teacher);
        } else {
            entry.setTeacher(null);
        }
    }

    private TimetableResponse toResponse(TimetableEntry entry) {
        return new TimetableResponse(
            entry.getId().toString(),
            entry.getDayOfWeek(),
            entry.getTime(),
            entry.getSubject(),
            entry.getSection().getId().toString(),
            "Grade " + entry.getSection().getSchoolClass().getGradeLabel() + " - " + entry.getSection().getLabel(),
            entry.getRoom(),
            entry.getTeacher() != null ? entry.getTeacher().getId().toString() : null,
            entry.getTeacher() != null ? entry.getTeacher().getUser().getFullName() : null
        );
    }
}
