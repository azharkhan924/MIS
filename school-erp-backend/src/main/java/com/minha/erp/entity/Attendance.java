package com.minha.erp.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(
    name = "attendance_records",
    indexes = {
        @Index(name = "idx_attendance_student", columnList = "student_id"),
        @Index(name = "idx_attendance_section_date", columnList = "section_id, attendance_date"),
        @Index(name = "idx_attendance_date", columnList = "attendance_date")
    },
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_attendance_student_date", columnNames = {"student_id", "attendance_date"})
    }
)
public class Attendance extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false, foreignKey = @ForeignKey(name = "fk_attendance_student"))
    private Student student;

    // Denormalized at time of marking so historical records stay correct even if a
    // student later transfers to a different section.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "section_id", nullable = false, foreignKey = @ForeignKey(name = "fk_attendance_section"))
    private Section section;

    @Column(name = "attendance_date", nullable = false)
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private AttendanceStatus status;

    @Column(length = 255)
    private String remarks;

    @Column(name = "marked_by", nullable = false, length = 50)
    private String markedBy; // username of teacher/admin who marked it

    protected Attendance() {
    }

    public Attendance(Student student, Section section, LocalDate date, AttendanceStatus status, String remarks, String markedBy) {
        this.student = student;
        this.section = section;
        this.date = date;
        this.status = status;
        this.remarks = remarks;
        this.markedBy = markedBy;
    }

    public UUID getId() {
        return id;
    }

    public Student getStudent() {
        return student;
    }

    public Section getSection() {
        return section;
    }

    public LocalDate getDate() {
        return date;
    }

    public AttendanceStatus getStatus() {
        return status;
    }

    public void setStatus(AttendanceStatus status) {
        this.status = status;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public String getMarkedBy() {
        return markedBy;
    }

    public void setMarkedBy(String markedBy) {
        this.markedBy = markedBy;
    }
}
