package com.minha.erp.dto.marks;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.util.List;

public record EnterMarksRequest(
    @NotBlank(message = "Exam id is required") String examId,
    @NotBlank(message = "Subject id is required") String subjectId,
    @NotEmpty(message = "At least one mark entry is required") @Valid List<Entry> entries
) {
    public record Entry(
        @NotBlank(message = "Student id is required") String studentId,
        @NotNull @PositiveOrZero(message = "Marks obtained cannot be negative") Double marksObtained,
        @NotNull(message = "Max marks is required") Double maxMarks
    ) {
    }
}
