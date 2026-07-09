package com.minha.erp.repository;

import com.minha.erp.entity.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface TeacherRepository extends JpaRepository<Teacher, UUID> {
    Optional<Teacher> findByUser_Id(UUID userId);
    Optional<Teacher> findByUser_UsernameIgnoreCase(String username);
    boolean existsByEmployeeNoIgnoreCase(String employeeNo);

    @org.springframework.data.jpa.repository.Query("SELECT MAX(t.employeeNo) FROM Teacher t WHERE t.employeeNo LIKE 'MIS-EMP-%'")
    java.util.Optional<String> findMaxEmployeeNo();
}
