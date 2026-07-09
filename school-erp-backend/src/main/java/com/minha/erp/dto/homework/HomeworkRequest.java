package com.minha.erp.dto.homework;

import jakarta.validation.constraints.NotBlank;

public record HomeworkRequest(
    @NotBlank String subject,
    @NotBlank String title,
    @NotBlank String dueDate,
    @NotBlank String grade,
    @NotBlank String status
) {}
