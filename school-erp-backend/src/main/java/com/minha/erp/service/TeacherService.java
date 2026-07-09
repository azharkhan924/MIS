package com.minha.erp.service;

import com.minha.erp.dto.teacher.TeacherRequest;
import com.minha.erp.dto.teacher.TeacherResponse;
import com.minha.erp.entity.Role;
import com.minha.erp.entity.Teacher;
import com.minha.erp.entity.User;
import com.minha.erp.exception.ConflictException;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.TeacherRepository;
import com.minha.erp.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class TeacherService {

    private final TeacherRepository teacherRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    public TeacherService(
        TeacherRepository teacherRepository,
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        AuditService auditService
    ) {
        this.teacherRepository = teacherRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<TeacherResponse> listAll() {
        return teacherRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public TeacherResponse create(TeacherRequest request, String actorUsername) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ConflictException("Email '" + request.email() + "' is already registered.");
        }

        // Auto-generate employeeNo: MIS-EMP-seq
        String prefix = "MIS-EMP-";
        String employeeNo;
        java.util.Optional<String> maxNo = teacherRepository.findMaxEmployeeNo();
        if (maxNo.isPresent()) {
            String suffix = maxNo.get().substring(prefix.length());
            try {
                int seq = Integer.parseInt(suffix) + 1;
                employeeNo = prefix + String.format("%04d", seq);
            } catch (NumberFormatException e) {
                employeeNo = prefix + "0001";
            }
        } else {
            employeeNo = prefix + "0001";
        }

        User user = new User(
            employeeNo, // Username is employeeNo
            request.email(),
            passwordEncoder.encode(request.password()),
            request.fullName(),
            Role.TEACHER
        );
        User savedUser = userRepository.save(user);

        Teacher teacher = new Teacher(
            savedUser,
            employeeNo,
            request.subjectSpecialization(),
            request.phoneNumber()
        );
        Teacher savedTeacher = teacherRepository.save(teacher);

        auditService.log(actorUsername, "TEACHER_CREATE", "Teacher", savedTeacher.getId().toString(), savedTeacher.getEmployeeNo(), null);
        return toResponse(savedTeacher);
    }

    @Transactional
    public void delete(UUID id, String actorUsername) {
        Teacher teacher = teacherRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + id));

        // Delete associated user
        User user = teacher.getUser();
        teacherRepository.delete(teacher);
        if (user != null) {
            userRepository.delete(user);
        }
        auditService.log(actorUsername, "TEACHER_DELETE", "Teacher", id.toString(), teacher.getEmployeeNo(), null);
    }

    private TeacherResponse toResponse(Teacher teacher) {
        return new TeacherResponse(
            teacher.getId().toString(),
            teacher.getUser() != null ? teacher.getUser().getUsername() : "",
            teacher.getUser() != null ? teacher.getUser().getFullName() : "",
            teacher.getUser() != null ? teacher.getUser().getEmail() : "",
            teacher.getEmployeeNo(),
            teacher.getSubjectSpecialization(),
            teacher.getPhoneNumber()
        );
    }
}
