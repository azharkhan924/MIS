package com.minha.erp.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "exams", indexes = {
    @Index(name = "idx_exam_class", columnList = "school_class_id"),
    @Index(name = "idx_exam_published", columnList = "published")
})
public class Exam extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 100)
    private String name; // e.g. "Mid-Term Examination"

    @Column(nullable = false, length = 50)
    private String term; // e.g. "Term 1"

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "school_class_id", nullable = false, foreignKey = @ForeignKey(name = "fk_exam_class"))
    private SchoolClass schoolClass;

    @Column(name = "exam_date", nullable = false)
    private LocalDate examDate;

    @Column(nullable = false)
    private boolean published = false;

    protected Exam() {
    }

    public Exam(String name, String term, SchoolClass schoolClass, LocalDate examDate) {
        this.name = name;
        this.term = term;
        this.schoolClass = schoolClass;
        this.examDate = examDate;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getTerm() {
        return term;
    }

    public SchoolClass getSchoolClass() {
        return schoolClass;
    }

    public LocalDate getExamDate() {
        return examDate;
    }

    public boolean isPublished() {
        return published;
    }

    public void setPublished(boolean published) {
        this.published = published;
    }
}
