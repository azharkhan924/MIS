package com.minha.erp.entity;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "timetable_entries")
public class TimetableEntry extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "day_of_week", nullable = false, length = 15)
    private String dayOfWeek; // Monday, Tuesday, etc.

    @Column(nullable = false, length = 20)
    private String time; // e.g., "08:30 AM"

    @Column(nullable = false, length = 100)
    private String subject;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "section_id", nullable = false)
    private Section section;

    @Column(nullable = false, length = 50)
    private String room;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "teacher_id")
    private Teacher teacher;

    protected TimetableEntry() {
    }

    public TimetableEntry(String dayOfWeek, String time, String subject, Section section, String room) {
        this.dayOfWeek = dayOfWeek;
        this.time = time;
        this.subject = subject;
        this.section = section;
        this.room = room;
    }

    public UUID getId() {
        return id;
    }

    public String getDayOfWeek() {
        return dayOfWeek;
    }

    public void setDayOfWeek(String dayOfWeek) {
        this.dayOfWeek = dayOfWeek;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public Section getSection() {
        return section;
    }

    public void setSection(Section section) {
        this.section = section;
    }

    public String getRoom() {
        return room;
    }

    public void setRoom(String room) {
        this.room = room;
    }

    public Teacher getTeacher() {
        return teacher;
    }

    public void setTeacher(Teacher teacher) {
        this.teacher = teacher;
    }
}

