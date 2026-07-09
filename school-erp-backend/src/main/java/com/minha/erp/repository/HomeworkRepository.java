package com.minha.erp.repository;

import com.minha.erp.entity.Homework;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface HomeworkRepository extends JpaRepository<Homework, UUID> {
    List<Homework> findByGradeOrderByDueDateAsc(String grade);
    List<Homework> findAllByOrderByDueDateAsc();
}
