package com.minha.erp.dto.complaints;

import jakarta.validation.constraints.Pattern;

public record UpdateComplaintStatusRequest(
    @Pattern(regexp = "OPEN|ASSIGNED|RESOLVED|CLOSED", message = "Invalid status") String status,
    String resolutionNotes
) {
}
