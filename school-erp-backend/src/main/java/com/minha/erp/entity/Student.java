package com.minha.erp.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(
    name = "students",
    indexes = {
        @Index(name = "idx_student_admission_no", columnList = "admission_no", unique = true),
        @Index(name = "idx_student_section", columnList = "section_id"),
        @Index(name = "idx_student_status", columnList = "status"),
        @Index(name = "idx_student_name", columnList = "full_name")
    }
)
public class Student extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "admission_no", nullable = false, unique = true, length = 30)
    private String admissionNo;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Gender gender;

    @Column(nullable = false)
    private LocalDate dob;

    @Column(nullable = false, unique = true, length = 120)
    private String email;

    @Column(nullable = false, length = 255)
    private String address;

    // Denormalized guardian contact for quick access / WhatsApp-Email automation.
    // Structured guardian relationships live in the `guardians` many-to-many below.
    @Column(name = "guardian_name", nullable = false, length = 150)
    private String guardianName;

    @Column(name = "guardian_phone", nullable = false, length = 20)
    private String guardianPhone;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "section_id", nullable = false, foreignKey = @ForeignKey(name = "fk_student_section"))
    private Section section;

    // Optional — only populated once the student is issued portal login credentials.
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true, foreignKey = @ForeignKey(name = "fk_student_user"))
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private StudentStatus status = StudentStatus.ACTIVE;

    // Cached rolling attendance percentage, recomputed by the Attendance module (Phase 2).
    @Column(name = "attendance_pct", nullable = false)
    private double attendancePct = 100.0;

    @Column(name = "joined_on", nullable = false)
    private LocalDate joinedOn;

    @ManyToMany
    @JoinTable(
        name = "student_guardians",
        joinColumns = @JoinColumn(name = "student_id", foreignKey = @ForeignKey(name = "fk_sg_student")),
        inverseJoinColumns = @JoinColumn(name = "parent_id", foreignKey = @ForeignKey(name = "fk_sg_parent"))
    )
    private Set<Parent> guardians = new HashSet<>();

    protected Student() {
    }

    public Student(String admissionNo, String fullName, Gender gender, LocalDate dob, String email,
                    String address, String guardianName, String guardianPhone, Section section,
                    LocalDate joinedOn) {
        this.admissionNo = admissionNo;
        this.fullName = fullName;
        this.gender = gender;
        this.dob = dob;
        this.email = email;
        this.address = address;
        this.guardianName = guardianName;
        this.guardianPhone = guardianPhone;
        this.section = section;
        this.joinedOn = joinedOn;
    }

    public UUID getId() {
        return id;
    }

    public String getAdmissionNo() {
        return admissionNo;
    }

    public void setAdmissionNo(String admissionNo) {
        this.admissionNo = admissionNo;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public Gender getGender() {
        return gender;
    }

    public void setGender(Gender gender) {
        this.gender = gender;
    }

    public LocalDate getDob() {
        return dob;
    }

    public void setDob(LocalDate dob) {
        this.dob = dob;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getGuardianName() {
        return guardianName;
    }

    public void setGuardianName(String guardianName) {
        this.guardianName = guardianName;
    }

    public String getGuardianPhone() {
        return guardianPhone;
    }

    public void setGuardianPhone(String guardianPhone) {
        this.guardianPhone = guardianPhone;
    }

    public Section getSection() {
        return section;
    }

    public void setSection(Section section) {
        this.section = section;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public StudentStatus getStatus() {
        return status;
    }

    public void setStatus(StudentStatus status) {
        this.status = status;
    }

    public double getAttendancePct() {
        return attendancePct;
    }

    public void setAttendancePct(double attendancePct) {
        this.attendancePct = attendancePct;
    }

    public LocalDate getJoinedOn() {
        return joinedOn;
    }

    public Set<Parent> getGuardians() {
        return guardians;
    }
}
