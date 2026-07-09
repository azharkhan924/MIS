package com.minha.erp.dto.marks;

public record ExamResponse(
    String id,
    String name,
    String term,
    String grade,
    String examDate,
    boolean published
) {
}
