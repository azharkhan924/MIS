package com.minha.erp.dto.attendance;

import java.util.List;

public record SectionAttendanceResponse(
    String sectionId,
    String grade,
    String section,
    String date,
    List<AttendanceRecordResponse> records
) {
}
