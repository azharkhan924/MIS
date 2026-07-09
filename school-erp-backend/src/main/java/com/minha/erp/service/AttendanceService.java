package com.minha.erp.service;

import com.minha.erp.dto.attendance.*;
import com.minha.erp.entity.*;
import com.minha.erp.exception.BadRequestException;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.mapper.AttendanceMapper;
import com.minha.erp.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final SectionRepository sectionRepository;
    private final AccessControlService accessControlService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public AttendanceService(
        AttendanceRepository attendanceRepository,
        StudentRepository studentRepository,
        SectionRepository sectionRepository,
        AccessControlService accessControlService,
        AuditService auditService,
        NotificationService notificationService
    ) {
        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
        this.sectionRepository = sectionRepository;
        this.accessControlService = accessControlService;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    @Transactional
    public SectionAttendanceResponse markAttendance(MarkAttendanceRequest request, String actorUsername) {
        Section section = sectionRepository.findById(UUID.fromString(request.sectionId()))
            .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + request.sectionId()));

        LocalDate date = LocalDate.parse(request.date());
        if (date.isAfter(LocalDate.now())) {
            throw new BadRequestException("Cannot mark attendance for a future date.");
        }

        for (MarkAttendanceRequest.Entry entry : request.entries()) {
            UUID studentId = UUID.fromString(entry.studentId());
            Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

            if (!student.getSection().getId().equals(section.getId())) {
                throw new BadRequestException(
                    "Student " + student.getFullName() + " does not belong to the selected section.");
            }

            AttendanceStatus status = AttendanceStatus.valueOf(entry.status());

            Attendance record = attendanceRepository.findByStudent_IdAndDate(studentId, date)
                .map(existing -> {
                    existing.setStatus(status);
                    existing.setRemarks(entry.remarks());
                    existing.setMarkedBy(actorUsername);
                    return existing;
                })
                .orElseGet(() -> new Attendance(student, section, date, status, entry.remarks(), actorUsername));

            attendanceRepository.save(record);
            recomputeAttendancePct(student);

            if (status == AttendanceStatus.ABSENT) {
                notificationService.notifyAbsent(
                    student.getGuardianName(), student.getGuardianPhone(), guardianEmailFor(student),
                    student.getFullName(), date.toString(),
                    section.getSchoolClass().getGradeLabel(), section.getLabel()
                );
            }
            if (student.getAttendancePct() < notificationService.getLowAttendanceThreshold()) {
                notificationService.notifyLowAttendance(
                    student.getGuardianName(), student.getGuardianPhone(), guardianEmailFor(student),
                    student.getFullName(), student.getAttendancePct()
                );
            }
        }

        auditService.log(actorUsername, "ATTENDANCE_MARK", "Section", section.getId().toString(),
            request.entries().size() + " students marked for " + date, null);

        return getSectionAttendance(section.getId().toString(), request.date());
    }

    @Transactional(readOnly = true)
    public SectionAttendanceResponse getSectionAttendance(String sectionId, String dateStr) {
        Section section = sectionRepository.findById(UUID.fromString(sectionId))
            .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + sectionId));
        LocalDate date = LocalDate.parse(dateStr);

        List<Student> students = studentRepository.findBySection_IdOrderByFullNameAsc(section.getId());
        List<Attendance> marked = attendanceRepository.findBySection_IdAndDate(section.getId(), date);
        Map<UUID, Attendance> byStudentId = marked.stream()
            .collect(Collectors.toMap(a -> a.getStudent().getId(), a -> a));

        List<AttendanceRecordResponse> records = students.stream()
            .map(student -> {
                Attendance record = byStudentId.get(student.getId());
                return new AttendanceRecordResponse(
                    student.getId().toString(),
                    student.getFullName(),
                    student.getAdmissionNo(),
                    date.toString(),
                    record != null ? record.getStatus().name() : "UNMARKED",
                    record != null ? record.getRemarks() : null
                );
            })
            .toList();

        return new SectionAttendanceResponse(
            section.getId().toString(),
            section.getSchoolClass().getGradeLabel(),
            section.getLabel(),
            date.toString(),
            records
        );
    }

    @Transactional(readOnly = true)
    public StudentAttendanceSummaryResponse getStudentAttendance(UUID studentId, LocalDate from, LocalDate to, String actorUsername) {
        accessControlService.assertCanViewStudent(studentId, actorUsername);

        Student student = studentRepository.findById(studentId)
            .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        List<Attendance> records = attendanceRepository.findByStudent_IdAndDateBetweenOrderByDateDesc(studentId, from, to);

        long present = records.stream().filter(a -> a.getStatus() == AttendanceStatus.PRESENT).count();
        long absent = records.stream().filter(a -> a.getStatus() == AttendanceStatus.ABSENT).count();
        long late = records.stream().filter(a -> a.getStatus() == AttendanceStatus.LATE).count();

        return new StudentAttendanceSummaryResponse(
            studentId.toString(),
            student.getAttendancePct(),
            present,
            absent,
            late,
            records.size(),
            records.stream().map(AttendanceMapper::toResponse).toList()
        );
    }

    /** Denormalized guardian contact only has a phone number; email (if any) comes from a linked Parent account. */
    private String guardianEmailFor(Student student) {
        return student.getGuardians().stream().findFirst().map(p -> p.getUser().getEmail()).orElse(null);
    }

    /** Recomputes a student's cached rolling attendance% from their full history. */
    private void recomputeAttendancePct(Student student) {
        long total = attendanceRepository.countByStudent_Id(student.getId());
        if (total == 0) {
            student.setAttendancePct(100.0);
        } else {
            long presentOrLate = attendanceRepository.countByStudent_IdAndStatusIn(
                student.getId(), List.of(AttendanceStatus.PRESENT, AttendanceStatus.LATE));
            student.setAttendancePct(Math.round((presentOrLate * 1000.0) / total) / 10.0);
        }
        studentRepository.save(student);
    }
}
