package com.minha.erp.dto.events;

public record EventResponse(
    String id,
    String title,
    String description,
    String eventDate,
    String location
) {}
