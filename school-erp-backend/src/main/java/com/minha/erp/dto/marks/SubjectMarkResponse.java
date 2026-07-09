package com.minha.erp.dto.marks;

public record SubjectMarkResponse(
    String subjectId,
    String subjectName,
    double marksObtained,
    double maxMarks,
    double percentage,
    String grade
) {
}
