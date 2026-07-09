package com.minha.erp.dto.leave;

public record LeaveResponse(
    String id,
    String teacherId,
    String teacherName,
    String startDate,
    String endDate,
    String reason,
    String status
) {}
