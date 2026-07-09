package com.minha.erp.dto.notices;

import jakarta.validation.constraints.NotBlank;

public record NoticeRequest(
    @NotBlank String title,
    @NotBlank String body,
    @NotBlank String category,
    @NotBlank String audience
) {}
