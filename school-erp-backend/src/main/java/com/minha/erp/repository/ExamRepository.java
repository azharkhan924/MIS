package com.minha.erp.repository;

import com.minha.erp.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ExamRepository extends JpaRepository<Exam, UUID> {
    List<Exam> findBySchoolClass_IdOrderByExamDateDesc(UUID schoolClassId);
    List<Exam> findAllByOrderByExamDateDesc();
}
