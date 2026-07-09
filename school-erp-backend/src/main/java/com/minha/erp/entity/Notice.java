package com.minha.erp.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "notices")
public class Notice extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String body;

    @Column(nullable = false, length = 20)
    private String category; // e.g. General, Exam, Fee, Event, Holiday

    @Column(name = "posted_on", nullable = false)
    private LocalDate postedOn;

    @Column(nullable = false, length = 100)
    private String audience; // comma-separated Roles, e.g. "STUDENT,PARENT"

    protected Notice() {
    }

    public Notice(String title, String body, String category, LocalDate postedOn, String audience) {
        this.title = title;
        this.body = body;
        this.category = category;
        this.postedOn = postedOn;
        this.audience = audience;
    }

    public UUID getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public LocalDate getPostedOn() {
        return postedOn;
    }

    public void setPostedOn(LocalDate postedOn) {
        this.postedOn = postedOn;
    }

    public String getAudience() {
        return audience;
    }

    public void setAudience(String audience) {
        this.audience = audience;
    }
}
