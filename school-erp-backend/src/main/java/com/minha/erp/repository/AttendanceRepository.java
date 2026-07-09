package com.minha.erp.repository;

import com.minha.erp.entity.Attendance;
import com.minha.erp.entity.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AttendanceRepository extends JpaRepository<Attendance, UUID> {

    Optional<Attendance> findByStudent_IdAndDate(UUID studentId, LocalDate date);

    List<Attendance> findBySection_IdAndDate(UUID sectionId, LocalDate date);

    List<Attendance> findByStudent_IdAndDateBetweenOrderByDateDesc(UUID studentId, LocalDate from, LocalDate to);

    long countByStudent_Id(UUID studentId);

    long countByStudent_IdAndStatusIn(UUID studentId, List<AttendanceStatus> statuses);
}
