package com.minha.erp.dto.timetable;

import jakarta.validation.constraints.NotBlank;

public record TimetableRequest(
    @NotBlank String dayOfWeek,
    @NotBlank String time,
    @NotBlank String subject,
    @NotBlank String sectionId,
    @NotBlank String room,
    String teacherId
) {}

