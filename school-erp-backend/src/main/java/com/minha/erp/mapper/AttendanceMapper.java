package com.minha.erp.mapper;

import com.minha.erp.dto.attendance.AttendanceRecordResponse;
import com.minha.erp.entity.Attendance;

public final class AttendanceMapper {

    private AttendanceMapper() {
    }

    public static AttendanceRecordResponse toResponse(Attendance a) {
        return new AttendanceRecordResponse(
            a.getStudent().getId().toString(),
            a.getStudent().getFullName(),
            a.getStudent().getAdmissionNo(),
            a.getDate().toString(),
            a.getStatus().name(),
            a.getRemarks()
        );
    }
}
