package com.minha.erp.dto.teacher;

public record TeacherResponse(
    String id,
    String username,
    String fullName,
    String email,
    String employeeNo,
    String subjectSpecialization,
    String phoneNumber
) {}
