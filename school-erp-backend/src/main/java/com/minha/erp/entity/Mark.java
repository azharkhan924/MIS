package com.minha.erp.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(
    name = "marks",
    indexes = {
        @Index(name = "idx_mark_exam", columnList = "exam_id"),
        @Index(name = "idx_mark_student", columnList = "student_id")
    },
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_mark_exam_subject_student", columnNames = {"exam_id", "subject_id", "student_id"})
    }
)
public class Mark extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "exam_id", nullable = false, foreignKey = @ForeignKey(name = "fk_mark_exam"))
    private Exam exam;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subject_id", nullable = false, foreignKey = @ForeignKey(name = "fk_mark_subject"))
    private Subject subject;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false, foreignKey = @ForeignKey(name = "fk_mark_student"))
    private Student student;

    @Column(name = "marks_obtained", nullable = false)
    private double marksObtained;

    @Column(name = "max_marks", nullable = false)
    private double maxMarks;

    protected Mark() {
    }

    public Mark(Exam exam, Subject subject, Student student, double marksObtained, double maxMarks) {
        this.exam = exam;
        this.subject = subject;
        this.student = student;
        this.marksObtained = marksObtained;
        this.maxMarks = maxMarks;
    }

    public UUID getId() {
        return id;
    }

    public Exam getExam() {
        return exam;
    }

    public Subject getSubject() {
        return subject;
    }

    public Student getStudent() {
        return student;
    }

    public double getMarksObtained() {
        return marksObtained;
    }

    public void setMarksObtained(double marksObtained) {
        this.marksObtained = marksObtained;
    }

    public double getMaxMarks() {
        return maxMarks;
    }

    public void setMaxMarks(double maxMarks) {
        this.maxMarks = maxMarks;
    }
}
