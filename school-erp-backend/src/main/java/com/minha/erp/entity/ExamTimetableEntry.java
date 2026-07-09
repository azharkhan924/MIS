package com.minha.erp.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "exam_timetable_entries")
public class ExamTimetableEntry extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "exam_id", nullable = false, foreignKey = @ForeignKey(name = "fk_exam_timetable_exam"))
    private Exam exam;

    @Column(nullable = false, length = 100)
    private String subject;

    @Column(name = "exam_date", nullable = false)
    private LocalDate examDate;

    @Column(nullable = false, length = 50)
    private String time; // e.g. "09:00 AM - 12:00 PM"

    @Column(nullable = false, length = 50)
    private String room; // e.g. "Examination Hall A"

    protected ExamTimetableEntry() {
    }

    public ExamTimetableEntry(Exam exam, String subject, LocalDate examDate, String time, String room) {
        this.exam = exam;
        this.subject = subject;
        this.examDate = examDate;
        this.time = time;
        this.room = room;
    }

    public UUID getId() {
        return id;
    }

    public Exam getExam() {
        return exam;
    }

    public void setExam(Exam exam) {
        this.exam = exam;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public LocalDate getExamDate() {
        return examDate;
    }

    public void setExamDate(LocalDate examDate) {
        this.examDate = examDate;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public String getRoom() {
        return room;
    }

    public void setRoom(String room) {
        this.room = room;
    }
}
