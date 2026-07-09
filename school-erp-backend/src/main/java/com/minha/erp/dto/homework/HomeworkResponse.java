package com.minha.erp.dto.homework;

public record HomeworkResponse(
    String id,
    String subject,
    String title,
    String dueDate,
    String grade,
    String status
) {}
