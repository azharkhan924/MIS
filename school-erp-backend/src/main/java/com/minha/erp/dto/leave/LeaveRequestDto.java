package com.minha.erp.dto.leave;

import jakarta.validation.constraints.NotBlank;

public record LeaveRequestDto(
    @NotBlank String startDate,
    @NotBlank String endDate,
    @NotBlank String reason,
    @NotBlank String status
) {}
