package com.minha.erp.dto.marks;

import jakarta.validation.constraints.NotBlank;

public record ExamRequest(
    @NotBlank(message = "Exam name is required") String name,
    @NotBlank(message = "Term is required") String term,
    @NotBlank(message = "Grade is required") String grade,
    @NotBlank(message = "Exam date is required") String examDate
) {
}
