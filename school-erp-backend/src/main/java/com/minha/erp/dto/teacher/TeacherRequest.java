package com.minha.erp.dto.teacher;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record TeacherRequest(
    @NotBlank String fullName,
    @NotBlank @Email String email,
    @NotBlank String password,
    String employeeNo,
    String subjectSpecialization,
    String phoneNumber
) {}
