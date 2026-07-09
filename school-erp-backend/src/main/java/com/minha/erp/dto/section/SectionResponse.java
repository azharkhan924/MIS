package com.minha.erp.dto.section;

public record SectionResponse(
    String id,
    String grade,
    String section,
    String classTeacherId,
    String classTeacherName
) {
}
