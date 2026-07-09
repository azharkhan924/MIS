package com.minha.erp.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "fee_invoices", indexes = {
    @Index(name = "idx_fee_student", columnList = "student_id"),
    @Index(name = "idx_fee_status", columnList = "status"),
    @Index(name = "idx_fee_due_date", columnList = "due_date")
})
public class FeeInvoice extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false, foreignKey = @ForeignKey(name = "fk_fee_student"))
    private Student student;

    @Column(nullable = false, length = 50)
    private String term; // e.g. "Term 1"

    @Column(name = "fee_type", nullable = false, length = 60)
    private String feeType; // e.g. "Tuition", "Transport", "Library"

    @Column(nullable = false)
    private double amount;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private FeeStatus status = FeeStatus.PENDING;

    @Column(name = "paid_on")
    private Instant paidOn;

    protected FeeInvoice() {
    }

    public FeeInvoice(Student student, String term, String feeType, double amount, LocalDate dueDate) {
        this.student = student;
        this.term = term;
        this.feeType = feeType;
        this.amount = amount;
        this.dueDate = dueDate;
    }

    public UUID getId() {
        return id;
    }

    public Student getStudent() {
        return student;
    }

    public String getTerm() {
        return term;
    }

    public String getFeeType() {
        return feeType;
    }

    public double getAmount() {
        return amount;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public FeeStatus getStatus() {
        return status;
    }

    public void setStatus(FeeStatus status) {
        this.status = status;
    }

    public Instant getPaidOn() {
        return paidOn;
    }

    public void setPaidOn(Instant paidOn) {
        this.paidOn = paidOn;
    }
}
