package com.minha.erp.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "school_classes", indexes = {
    @Index(name = "idx_class_grade", columnList = "grade_label", unique = true)
})
public class SchoolClass extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "grade_label", nullable = false, length = 20)
    private String gradeLabel; // "6", "7", ... "12"

    protected SchoolClass() {
    }

    public SchoolClass(String gradeLabel) {
        this.gradeLabel = gradeLabel;
    }

    public UUID getId() {
        return id;
    }

    public String getGradeLabel() {
        return gradeLabel;
    }

    public void setGradeLabel(String gradeLabel) {
        this.gradeLabel = gradeLabel;
    }
}
