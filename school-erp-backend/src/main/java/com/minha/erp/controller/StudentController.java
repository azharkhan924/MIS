package com.minha.erp.controller;

import com.minha.erp.dto.common.PagedResponse;
import com.minha.erp.dto.student.StudentRequest;
import com.minha.erp.dto.student.StudentResponse;
import com.minha.erp.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/students")
@Tag(name = "Students", description = "Student directory — search, filter, and manage student records")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "List students with search, filters, and pagination")
    public ResponseEntity<PagedResponse<StudentResponse>> list(
        @RequestParam(required = false) String search,
        @RequestParam(required = false) String grade,
        @RequestParam(required = false) String section,
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize
    ) {
        return ResponseEntity.ok(studentService.list(search, grade, section, status, page, pageSize));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get the current student's own profile")
    public ResponseEntity<StudentResponse> myProfile(Authentication authentication) {
        return ResponseEntity.ok(studentService.getMyProfile(authentication.getName()));
    }

    @GetMapping("/me/children")
    @PreAuthorize("hasRole('PARENT')")
    @Operation(summary = "Get the current parent's linked children")
    public ResponseEntity<java.util.List<StudentResponse>> myChildren(Authentication authentication) {
        return ResponseEntity.ok(studentService.getMyChildren(authentication.getName()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Get a single student by id")
    public ResponseEntity<StudentResponse> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(studentService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new student (Admin only)")
    public ResponseEntity<StudentResponse> create(@Valid @RequestBody StudentRequest request, Authentication authentication) {
        StudentResponse created = studentService.create(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update an existing student (Admin only)")
    public ResponseEntity<StudentResponse> update(
        @PathVariable UUID id, @Valid @RequestBody StudentRequest request, Authentication authentication
    ) {
        return ResponseEntity.ok(studentService.update(id, request, authentication.getName()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Remove a student from the register (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication authentication) {
        studentService.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
