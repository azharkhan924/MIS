package com.minha.erp.dto.marks;

import java.util.List;

public record ReportCardResponse(
    String studentId,
    String studentName,
    String examId,
    String examName,
    String term,
    List<SubjectMarkResponse> subjects,
    double totalObtained,
    double totalMax,
    double overallPercentage,
    String overallGrade,
    Integer rankInSection,
    Integer sectionSize
) {
}
