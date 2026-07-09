package com.minha.erp.dto.attendance;

public record AttendanceRecordResponse(
    String studentId,
    String studentName,
    String admissionNo,
    String date,
    String status,
    String remarks
) {
}
