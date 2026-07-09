package com.minha.erp.dto.attendance;

import java.util.List;

public record StudentAttendanceSummaryResponse(
    String studentId,
    double attendancePct,
    long presentDays,
    long absentDays,
    long lateDays,
    long totalDays,
    List<AttendanceRecordResponse> records
) {
}
