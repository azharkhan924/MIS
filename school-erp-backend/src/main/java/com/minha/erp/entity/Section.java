package com.minha.erp.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(
    name = "sections",
    indexes = { @Index(name = "idx_section_class", columnList = "school_class_id") },
    uniqueConstraints = { @UniqueConstraint(name = "uq_class_section", columnNames = {"school_class_id", "label"}) }
)
public class Section extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 5)
    private String label; // "A", "B", "C"

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "school_class_id", nullable = false, foreignKey = @ForeignKey(name = "fk_section_class"))
    private SchoolClass schoolClass;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "class_teacher_id", foreignKey = @ForeignKey(name = "fk_section_teacher"))
    private Teacher classTeacher;

    protected Section() {
    }

    public Section(String label, SchoolClass schoolClass) {
        this.label = label;
        this.schoolClass = schoolClass;
    }

    public UUID getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public SchoolClass getSchoolClass() {
        return schoolClass;
    }

    public void setSchoolClass(SchoolClass schoolClass) {
        this.schoolClass = schoolClass;
    }

    public Teacher getClassTeacher() {
        return classTeacher;
    }

    public void setClassTeacher(Teacher classTeacher) {
        this.classTeacher = classTeacher;
    }
}
