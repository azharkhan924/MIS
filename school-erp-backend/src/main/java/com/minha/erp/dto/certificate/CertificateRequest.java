package com.minha.erp.dto.certificate;

import jakarta.validation.constraints.NotBlank;

public record CertificateRequest(
    @NotBlank String studentId,
    @NotBlank String title,
    @NotBlank String issueDate,
    String description
) {}
