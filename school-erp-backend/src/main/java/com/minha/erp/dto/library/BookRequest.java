package com.minha.erp.dto.library;

import jakarta.validation.constraints.NotBlank;

public record BookRequest(
    @NotBlank String title,
    @NotBlank String author,
    @NotBlank String isbn,
    @NotBlank String status
) {}
