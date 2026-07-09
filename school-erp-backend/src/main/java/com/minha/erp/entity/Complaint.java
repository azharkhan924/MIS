package com.minha.erp.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "complaints", indexes = {
    @Index(name = "idx_complaint_raised_by", columnList = "raised_by_user_id"),
    @Index(name = "idx_complaint_status", columnList = "status"),
    @Index(name = "idx_complaint_category", columnList = "category")
})
public class Complaint extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "raised_by_user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_complaint_raised_by"))
    private User raisedBy;

    @Column(nullable = false, length = 50)
    private String category; // Bullying, Infrastructure, Teacher, Transport, Fees, Academic, General

    @Column(nullable = false, length = 150)
    private String subject;

    @Column(nullable = false, length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private ComplaintStatus status = ComplaintStatus.OPEN;

    @Column(name = "resolution_notes", length = 1000)
    private String resolutionNotes;

    protected Complaint() {
    }

    public Complaint(User raisedBy, String category, String subject, String description) {
        this.raisedBy = raisedBy;
        this.category = category;
        this.subject = subject;
        this.description = description;
    }

    public UUID getId() {
        return id;
    }

    public User getRaisedBy() {
        return raisedBy;
    }

    public String getCategory() {
        return category;
    }

    public String getSubject() {
        return subject;
    }

    public String getDescription() {
        return description;
    }

    public ComplaintStatus getStatus() {
        return status;
    }

    public void setStatus(ComplaintStatus status) {
        this.status = status;
    }

    public String getResolutionNotes() {
        return resolutionNotes;
    }

    public void setResolutionNotes(String resolutionNotes) {
        this.resolutionNotes = resolutionNotes;
    }
}
