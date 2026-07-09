package com.minha.erp.dto.attendance;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.util.List;

public record MarkAttendanceRequest(
    @NotNull(message = "Section id is required") String sectionId,
    @NotBlank(message = "Date is required") String date, // ISO yyyy-MM-dd
    @NotEmpty(message = "At least one attendance entry is required") @Valid List<Entry> entries
) {
    public record Entry(
        @NotBlank(message = "Student id is required") String studentId,
        @Pattern(regexp = "PRESENT|ABSENT|LATE", message = "Status must be PRESENT, ABSENT, or LATE") String status,
        String remarks
    ) {
    }
}
