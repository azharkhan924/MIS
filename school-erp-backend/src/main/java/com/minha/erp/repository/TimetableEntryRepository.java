package com.minha.erp.repository;

import com.minha.erp.entity.TimetableEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface TimetableEntryRepository extends JpaRepository<TimetableEntry, UUID> {
    List<TimetableEntry> findBySection_Id(UUID sectionId);
    List<TimetableEntry> findBySection_ClassTeacher_Id(UUID teacherId);
    List<TimetableEntry> findByDayOfWeekAndTime(String dayOfWeek, String time);
}

