package com.minha.erp.repository;

import com.minha.erp.entity.ExamTimetableEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ExamTimetableEntryRepository extends JpaRepository<ExamTimetableEntry, UUID> {
    List<ExamTimetableEntry> findByExam_IdOrderByExamDateAsc(UUID examId);
}
