package com.minha.erp.service;

import com.minha.erp.dto.common.PagedResponse;
import com.minha.erp.dto.student.StudentRequest;
import com.minha.erp.dto.student.StudentResponse;
import com.minha.erp.entity.Parent;
import com.minha.erp.entity.Section;
import com.minha.erp.entity.Student;
import com.minha.erp.exception.BadRequestException;
import com.minha.erp.exception.ConflictException;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.mapper.StudentMapper;
import com.minha.erp.repository.ParentRepository;
import com.minha.erp.repository.SectionRepository;
import com.minha.erp.repository.StudentRepository;
import com.minha.erp.repository.StudentSpecifications;
import com.minha.erp.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.minha.erp.entity.User;
import com.minha.erp.entity.Role;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final SectionRepository sectionRepository;
    private final UserRepository userRepository;
    private final ParentRepository parentRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    public StudentService(
        StudentRepository studentRepository,
        SectionRepository sectionRepository,
        UserRepository userRepository,
        ParentRepository parentRepository,
        PasswordEncoder passwordEncoder,
        AuditService auditService
    ) {
        this.studentRepository = studentRepository;
        this.sectionRepository = sectionRepository;
        this.userRepository = userRepository;
        this.parentRepository = parentRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public PagedResponse<StudentResponse> list(String search, String grade, String section, String status, int page, int pageSize) {
        if (page < 1) throw new BadRequestException("Page must be 1 or greater.");
        if (pageSize < 1 || pageSize > 100) throw new BadRequestException("Page size must be between 1 and 100.");

        Page<Student> result = studentRepository.findAll(
            StudentSpecifications.withFilters(search, grade, section, status),
            PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"))
        );

        List<StudentResponse> items = result.getContent().stream().map(StudentMapper::toResponse).toList();
        return PagedResponse.of(items, result.getTotalElements(), page, pageSize);
    }

    @Transactional(readOnly = true)
    public StudentResponse getById(UUID id) {
        return StudentMapper.toResponse(findEntity(id));
    }

    @Transactional
    public StudentResponse create(StudentRequest request, String actorUsername) {
        if (studentRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ConflictException("A student with email '" + request.email() + "' already exists.");
        }

        // Auto-generate admissionNo: MIS-year-seq
        String prefix = "MIS-" + LocalDate.now().getYear() + "-";
        String admissionNo;
        java.util.Optional<String> maxNo = studentRepository.findMaxAdmissionNoByPrefix(prefix);
        if (maxNo.isPresent()) {
            String suffix = maxNo.get().substring(prefix.length());
            try {
                int seq = Integer.parseInt(suffix) + 1;
                admissionNo = prefix + String.format("%04d", seq);
            } catch (NumberFormatException e) {
                admissionNo = prefix + "0001";
            }
        } else {
            admissionNo = prefix + "0001";
        }

        Section section = resolveSection(request.grade(), request.section());
        LocalDate dob = LocalDate.parse(request.dob());

        Student student = new Student(
            admissionNo,
            request.name(),
            StudentMapper.toEntityGender(request.gender()),
            dob,
            request.email(),
            request.address(),
            request.guardianName(),
            request.guardianPhone(),
            section,
            LocalDate.now()
        );
        if (request.status() != null) {
            student.setStatus(StudentMapper.toEntityStatus(request.status()));
        }

        // Auto-generate Student User account
        String dobStr = String.format("%02d%02d%d", dob.getDayOfMonth(), dob.getMonthValue(), dob.getYear());
        String plainStudentPassword = "MIS@" + dobStr;
        User studentUser = new User(
            admissionNo, // Username is admissionNo
            request.email(),
            passwordEncoder.encode(plainStudentPassword),
            request.name(),
            Role.STUDENT
        );
        User savedStudentUser = userRepository.save(studentUser);
        student.setUser(savedStudentUser);

        // Find or create Parent User & Profile matching guardianPhone
        String parentPhoneClean = request.guardianPhone().replaceAll("[^0-9+]", "");
        Parent parent = parentRepository.findByPhoneNumber(parentPhoneClean).orElseGet(() -> {
            String parentEmail = "parent." + parentPhoneClean + "@minhaschool.edu";
            User parentUser;
            if (userRepository.existsByUsernameIgnoreCase(parentPhoneClean)) {
                parentUser = userRepository.findByUsernameIgnoreCase(parentPhoneClean).get();
            } else {
                parentUser = new User(
                    parentPhoneClean, // Username is guardianPhone
                    parentEmail,
                    passwordEncoder.encode("parent123"), // default password
                    request.guardianName(),
                    Role.PARENT
                );
                parentUser = userRepository.save(parentUser);
            }
            Parent newParent = new Parent(parentUser, parentPhoneClean);
            return parentRepository.save(newParent);
        });

        // Link student and parent
        student.getGuardians().add(parent);

        Student saved = studentRepository.save(student);
        auditService.log(actorUsername, "STUDENT_CREATE", "Student", saved.getId().toString(), saved.getAdmissionNo(), null);
        return StudentMapper.toResponse(saved);
    }

    @Transactional
    public StudentResponse update(UUID id, StudentRequest request, String actorUsername) {
        Student student = findEntity(id);

        if (!student.getEmail().equalsIgnoreCase(request.email())
            && studentRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ConflictException("A student with email '" + request.email() + "' already exists.");
        }

        Section section = resolveSection(request.grade(), request.section());
        student.setFullName(request.name());
        student.setGender(StudentMapper.toEntityGender(request.gender()));
        student.setDob(LocalDate.parse(request.dob()));
        student.setEmail(request.email());
        student.setAddress(request.address());
        student.setGuardianName(request.guardianName());
        student.setGuardianPhone(request.guardianPhone());
        student.setSection(section);
        if (request.status() != null) {
            student.setStatus(StudentMapper.toEntityStatus(request.status()));
        }

        Student saved = studentRepository.save(student);
        auditService.log(actorUsername, "STUDENT_UPDATE", "Student", saved.getId().toString(), saved.getAdmissionNo(), null);
        return StudentMapper.toResponse(saved);
    }

    @Transactional
    public void delete(UUID id, String actorUsername) {
        Student student = findEntity(id);
        studentRepository.delete(student);
        auditService.log(actorUsername, "STUDENT_DELETE", "Student", id.toString(), student.getAdmissionNo(), null);
    }

    @Transactional(readOnly = true)
    public StudentResponse getMyProfile(String username) {
        var user = userRepository.findByUsernameIgnoreCase(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        Student student = studentRepository.findByUser_Id(user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("No student record linked to this account."));
        return StudentMapper.toResponse(student);
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getMyChildren(String username) {
        var user = userRepository.findByUsernameIgnoreCase(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        Parent parent = parentRepository.findByUser_Id(user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("No parent record linked to this account."));
        return parent.getChildren().stream().map(StudentMapper::toResponse).toList();
    }

    private Student findEntity(UUID id) {
        return studentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
    }

    private Section resolveSection(String grade, String sectionLabel) {
        return sectionRepository.findBySchoolClass_GradeLabelAndLabel(grade, sectionLabel)
            .orElseThrow(() -> new BadRequestException(
                "No section '" + sectionLabel + "' found for grade '" + grade + "'. Create the class/section first."));
    }
}
