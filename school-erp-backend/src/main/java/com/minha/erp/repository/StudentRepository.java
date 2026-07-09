package com.minha.erp.repository;

import com.minha.erp.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;
import java.util.UUID;

public interface StudentRepository extends JpaRepository<Student, UUID>, JpaSpecificationExecutor<Student> {
    boolean existsByAdmissionNoIgnoreCase(String admissionNo);
    boolean existsByEmailIgnoreCase(String email);
    Optional<Student> findByUser_Id(UUID userId);
    java.util.List<Student> findBySection_IdOrderByFullNameAsc(UUID sectionId);
    java.util.List<Student> findByStatus(com.minha.erp.entity.StudentStatus status);

    @org.springframework.data.jpa.repository.Query("SELECT MAX(s.admissionNo) FROM Student s WHERE s.admissionNo LIKE :prefix%")
    java.util.Optional<String> findMaxAdmissionNoByPrefix(@org.springframework.data.repository.query.Param("prefix") String prefix);
}
