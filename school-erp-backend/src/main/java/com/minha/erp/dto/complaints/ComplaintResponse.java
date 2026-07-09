package com.minha.erp.dto.complaints;

public record ComplaintResponse(
    String id,
    String category,
    String subject,
    String description,
    String status,
    String resolutionNotes,
    String raisedByName,
    String raisedByRole,
    String createdAt
) {
}
