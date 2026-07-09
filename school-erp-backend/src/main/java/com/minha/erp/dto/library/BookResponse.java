package com.minha.erp.dto.library;

public record BookResponse(
    String id,
    String title,
    String author,
    String isbn,
    String status
) {}
