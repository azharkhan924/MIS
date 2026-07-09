package com.minha.erp.dto.transport;

public record TransportResponse(
    String id,
    String routeNo,
    String driverName,
    String driverPhone,
    String stops,
    String status
) {}
