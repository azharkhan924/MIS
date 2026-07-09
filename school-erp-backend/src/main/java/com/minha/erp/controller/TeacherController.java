package com.minha.erp.controller;

import com.minha.erp.dto.section.SectionResponse;
import com.minha.erp.dto.student.StudentResponse;
import com.minha.erp.dto.teacher.TeacherRequest;
import com.minha.erp.dto.teacher.TeacherResponse;
import com.minha.erp.entity.Section;
import com.minha.erp.entity.Teacher;
import com.minha.erp.entity.TimetableEntry;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.mapper.StudentMapper;
import com.minha.erp.repository.SectionRepository;
import com.minha.erp.repository.StudentRepository;
import com.minha.erp.repository.TeacherRepository;
import com.minha.erp.repository.TimetableEntryRepository;
import com.minha.erp.service.TeacherService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/teachers")
@Tag(name = "Teachers", description = "Teacher management & teacher-specific student lists")
@Transactional(readOnly = true)
public class TeacherController {

    private final TeacherService teacherService;
    private final TeacherRepository teacherRepository;
    private final SectionRepository sectionRepository;
    private final StudentRepository studentRepository;
    private final TimetableEntryRepository timetableEntryRepository;

    public TeacherController(
        TeacherService teacherService,
        TeacherRepository teacherRepository,
        SectionRepository sectionRepository,
        StudentRepository studentRepository,
        TimetableEntryRepository timetableEntryRepository
    ) {
        this.teacherService = teacherService;
        this.teacherRepository = teacherRepository;
        this.sectionRepository = sectionRepository;
        this.studentRepository = studentRepository;
        this.timetableEntryRepository = timetableEntryRepository;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all teachers (Admin only)")
    public ResponseEntity<List<TeacherResponse>> list() {
        return ResponseEntity.ok(teacherService.listAll());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new teacher (Admin only)")
    public ResponseEntity<TeacherResponse> create(@Valid @RequestBody TeacherRequest request, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(teacherService.create(request, auth.getName()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a teacher (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        teacherService.delete(id, auth.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/availability")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get teacher availability for a given day and time slot")
    public ResponseEntity<List<Map<String, Object>>> getAvailability(
        @RequestParam String dayOfWeek,
        @RequestParam String time
    ) {
        // Find all timetable entries for this day+time to know who is busy
        List<TimetableEntry> busyEntries = timetableEntryRepository.findByDayOfWeekAndTime(dayOfWeek, time);
        Map<UUID, TimetableEntry> busyTeacherMap = new HashMap<>();
        for (TimetableEntry entry : busyEntries) {
            if (entry.getTeacher() != null) {
                busyTeacherMap.put(entry.getTeacher().getId(), entry);
            }
        }

        // Get all teachers and mark busy/free
        List<Teacher> allTeachers = teacherRepository.findAll();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Teacher teacher : allTeachers) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", teacher.getId().toString());
            item.put("fullName", teacher.getUser().getFullName());
            item.put("subjectSpecialization", teacher.getSubjectSpecialization());
            TimetableEntry busyEntry = busyTeacherMap.get(teacher.getId());
            if (busyEntry != null) {
                item.put("busy", true);
                item.put("busyWith", busyEntry.getSubject());
                item.put("busySection", "Grade " + busyEntry.getSection().getSchoolClass().getGradeLabel() + " - " + busyEntry.getSection().getLabel());
            } else {
                item.put("busy", false);
                item.put("busyWith", null);
                item.put("busySection", null);
            }
            result.add(item);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/my-sections")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "List class sections assigned to the logged-in teacher")
    public ResponseEntity<List<SectionResponse>> getMySections(Authentication auth) {
        Teacher teacher = teacherRepository.findByUser_UsernameIgnoreCase(auth.getName())
            .orElseThrow(() -> new ResourceNotFoundException("Teacher profile not found for user: " + auth.getName()));

        List<SectionResponse> list = sectionRepository.findByClassTeacher_Id(teacher.getId())
            .stream()
            .map(s -> new SectionResponse(
                s.getId().toString(),
                s.getSchoolClass().getGradeLabel(),
                s.getLabel(),
                teacher.getId().toString(),
                teacher.getUser().getFullName()
            ))
            .toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/my-students")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "List students of the class section assigned to the logged-in teacher")
    public ResponseEntity<List<StudentResponse>> getMyStudents(
        @RequestParam(required = false) UUID sectionId,
        Authentication auth
    ) {
        Teacher teacher = teacherRepository.findByUser_UsernameIgnoreCase(auth.getName())
            .orElseThrow(() -> new ResourceNotFoundException("Teacher profile not found for user: " + auth.getName()));

        List<Section> sections = sectionRepository.findByClassTeacher_Id(teacher.getId());
        if (sections.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        Section activeSection;
        if (sectionId != null) {
            activeSection = sections.stream()
                .filter(s -> s.getId().equals(sectionId))
                .findFirst()
                .orElseThrow(() -> new AccessDeniedException("You are not the class teacher of this section."));
        } else {
            activeSection = sections.get(0);
        }

        List<StudentResponse> students = studentRepository.findBySection_IdOrderByFullNameAsc(activeSection.getId())
            .stream().map(StudentMapper::toResponse).toList();
        return ResponseEntity.ok(students);
    }
}
