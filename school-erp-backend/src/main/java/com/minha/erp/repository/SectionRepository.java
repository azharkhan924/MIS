package com.minha.erp.repository;

import com.minha.erp.entity.Section;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface SectionRepository extends JpaRepository<Section, UUID> {
    Optional<Section> findBySchoolClass_GradeLabelAndLabel(String gradeLabel, String label);
    java.util.List<Section> findByClassTeacher_Id(UUID teacherId);
}
