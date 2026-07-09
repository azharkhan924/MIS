package com.minha.erp.controller;

import com.minha.erp.dto.section.SectionResponse;
import com.minha.erp.entity.Section;
import com.minha.erp.entity.Teacher;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.SectionRepository;
import com.minha.erp.repository.TeacherRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/sections")
@Tag(name = "Sections", description = "Lookup for grade/section UUIDs, used by attendance and other modules")
@Transactional(readOnly = true)
public class SectionController {

    private static final List<String> GRADE_ORDER = List.of(
        "Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"
    );

    private final SectionRepository sectionRepository;
    private final TeacherRepository teacherRepository;

    public SectionController(SectionRepository sectionRepository, TeacherRepository teacherRepository) {
        this.sectionRepository = sectionRepository;
        this.teacherRepository = teacherRepository;
    }

    @GetMapping
    @Operation(summary = "List all class sections")
    public List<SectionResponse> list() {
        return sectionRepository.findAll().stream()
            .map(s -> new SectionResponse(
                s.getId().toString(),
                s.getSchoolClass().getGradeLabel(),
                s.getLabel(),
                s.getClassTeacher() != null ? s.getClassTeacher().getId().toString() : null,
                s.getClassTeacher() != null && s.getClassTeacher().getUser() != null ? s.getClassTeacher().getUser().getFullName() : null
            ))
            .sorted(Comparator.comparingInt((SectionResponse s) -> {
                int idx = GRADE_ORDER.indexOf(s.grade());
                return idx != -1 ? idx : 999;
            }).thenComparing(SectionResponse::section))
            .toList();
    }

    @PutMapping("/{sectionId}/class-teacher")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    @Operation(summary = "Assign a teacher as class teacher for a class section (Admin only)")
    public ResponseEntity<SectionResponse> assignClassTeacher(
        @PathVariable UUID sectionId,
        @RequestParam(required = false) UUID teacherId
    ) {
        Section section = sectionRepository.findById(sectionId)
            .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + sectionId));

        if (teacherId != null) {
            Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + teacherId));
            section.setClassTeacher(teacher);
        } else {
            section.setClassTeacher(null);
        }

        Section saved = sectionRepository.save(section);
        return ResponseEntity.ok(new SectionResponse(
            saved.getId().toString(),
            saved.getSchoolClass().getGradeLabel(),
            saved.getLabel(),
            saved.getClassTeacher() != null ? saved.getClassTeacher().getId().toString() : null,
            saved.getClassTeacher() != null && saved.getClassTeacher().getUser() != null ? saved.getClassTeacher().getUser().getFullName() : null
        ));
    }
}
