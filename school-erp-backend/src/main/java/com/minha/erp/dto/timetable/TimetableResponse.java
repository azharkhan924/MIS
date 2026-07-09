package com.minha.erp.dto.timetable;

public record TimetableResponse(
    String id,
    String dayOfWeek,
    String time,
    String subject,
    String sectionId,
    String gradeSectionLabel,
    String room,
    String teacherId,
    String teacherName
) {}

