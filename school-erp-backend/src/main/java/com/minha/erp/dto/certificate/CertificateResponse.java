package com.minha.erp.dto.certificate;

public record CertificateResponse(
    String id,
    String studentId,
    String studentName,
    String title,
    String issueDate,
    String description
) {}
