package com.minha.erp.dto.marks;

import java.util.List;

public record SubjectRosterResponse(
    String examId,
    String subjectId,
    String subjectName,
    List<RosterEntry> entries
) {
    public record RosterEntry(
        String studentId,
        String studentName,
        String admissionNo,
        Double marksObtained,
        Double maxMarks
    ) {
    }
}
