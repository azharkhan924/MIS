package com.minha.erp.dto.exam;

import jakarta.validation.constraints.NotBlank;

public record ExamTimetableRequest(
    @NotBlank String examId,
    @NotBlank String subject,
    @NotBlank String examDate, // ISO yyyy-MM-dd
    @NotBlank String time,
    @NotBlank String room
) {}
