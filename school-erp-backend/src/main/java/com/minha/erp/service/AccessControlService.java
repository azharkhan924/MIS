package com.minha.erp.service;

import com.minha.erp.entity.Parent;
import com.minha.erp.entity.Role;
import com.minha.erp.entity.Student;
import com.minha.erp.entity.User;
import com.minha.erp.exception.BadRequestException;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.repository.ParentRepository;
import com.minha.erp.repository.StudentRepository;
import com.minha.erp.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.UUID;

/** Verifies that the current user is allowed to view a given student's data — self, guardian, or staff. */
@Service
public class AccessControlService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final ParentRepository parentRepository;

    public AccessControlService(UserRepository userRepository, StudentRepository studentRepository, ParentRepository parentRepository) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.parentRepository = parentRepository;
    }

    public void assertCanViewStudent(UUID studentId, String actorUsername) {
        User actor = userRepository.findByUsernameIgnoreCase(actorUsername)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + actorUsername));

        if (actor.getRole() == Role.ADMIN || actor.getRole() == Role.TEACHER) {
            return;
        }

        if (actor.getRole() == Role.STUDENT) {
            Student self = studentRepository.findByUser_Id(actor.getId())
                .orElseThrow(() -> new ResourceNotFoundException("No student record linked to this account."));
            if (!self.getId().equals(studentId)) {
                throw new BadRequestException("You can only view your own records.");
            }
            return;
        }

        if (actor.getRole() == Role.PARENT) {
            Parent parent = parentRepository.findByUser_Id(actor.getId())
                .orElseThrow(() -> new ResourceNotFoundException("No parent record linked to this account."));
            boolean isGuardian = parent.getChildren().stream().anyMatch(child -> child.getId().equals(studentId));
            if (!isGuardian) {
                throw new BadRequestException("You can only view your own child's records.");
            }
        }
    }
}
