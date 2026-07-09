package com.minha.erp.repository;

import com.minha.erp.entity.Mark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MarkRepository extends JpaRepository<Mark, UUID> {
    Optional<Mark> findByExam_IdAndSubject_IdAndStudent_Id(UUID examId, UUID subjectId, UUID studentId);
    List<Mark> findByExam_IdAndSubject_IdAndStudent_Section_Id(UUID examId, UUID subjectId, UUID sectionId);
    List<Mark> findByExam_IdAndStudent_Id(UUID examId, UUID studentId);
    List<Mark> findByExam_IdAndStudent_Section_Id(UUID examId, UUID sectionId);
    List<Mark> findByExam_Id(UUID examId);
}
