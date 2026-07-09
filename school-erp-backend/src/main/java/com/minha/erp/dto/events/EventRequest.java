package com.minha.erp.dto.events;

import jakarta.validation.constraints.NotBlank;

public record EventRequest(
    @NotBlank String title,
    String description,
    @NotBlank String eventDate,
    @NotBlank String location
) {}
