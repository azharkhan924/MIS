package com.minha.erp.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "teachers", indexes = {
    @Index(name = "idx_teacher_employee_no", columnList = "employee_no", unique = true)
})
public class Teacher extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true, foreignKey = @ForeignKey(name = "fk_teacher_user"))
    private User user;

    @Column(name = "employee_no", nullable = false, length = 30)
    private String employeeNo;

    @Column(length = 100)
    private String subjectSpecialization;

    @Column(name = "phone_number", length = 20)
    private String phoneNumber;

    protected Teacher() {
    }

    public Teacher(User user, String employeeNo, String subjectSpecialization, String phoneNumber) {
        this.user = user;
        this.employeeNo = employeeNo;
        this.subjectSpecialization = subjectSpecialization;
        this.phoneNumber = phoneNumber;
    }

    public UUID getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public String getEmployeeNo() {
        return employeeNo;
    }

    public String getSubjectSpecialization() {
        return subjectSpecialization;
    }

    public void setSubjectSpecialization(String subjectSpecialization) {
        this.subjectSpecialization = subjectSpecialization;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }
}
