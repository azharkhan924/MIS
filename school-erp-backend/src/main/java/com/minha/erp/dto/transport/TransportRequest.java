package com.minha.erp.dto.transport;

import jakarta.validation.constraints.NotBlank;

public record TransportRequest(
    @NotBlank String routeNo,
    @NotBlank String driverName,
    @NotBlank String driverPhone,
    @NotBlank String stops,
    @NotBlank String status
) {}
