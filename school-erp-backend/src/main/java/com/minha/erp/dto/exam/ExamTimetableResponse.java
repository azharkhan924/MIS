package com.minha.erp.dto.exam;

public record ExamTimetableResponse(
    String id,
    String examId,
    String examName,
    String subject,
    String examDate,
    String time,
    String room
) {}
