package com.minha.erp.dto.student;

public record StudentResponse(
    String id,
    String admissionNo,
    String name,
    String grade,
    String section,
    String gender,
    String dob,
    String guardianName,
    String guardianPhone,
    String email,
    String address,
    double attendancePct,
    String status,
    String joinedOn
) {
}
