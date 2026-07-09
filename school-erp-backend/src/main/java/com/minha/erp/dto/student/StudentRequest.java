package com.minha.erp.dto.student;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record StudentRequest(
    @NotBlank(message = "Name is required") String name,
    String admissionNo,
    @NotBlank(message = "Grade is required") String grade,
    @NotBlank(message = "Section is required") String section,
    @Pattern(regexp = "Male|Female|Other", message = "Gender must be Male, Female, or Other") String gender,
    @NotBlank(message = "Date of birth is required") String dob, // ISO yyyy-MM-dd
    @NotBlank(message = "Guardian name is required") String guardianName,
    @NotBlank(message = "Guardian phone is required") String guardianPhone,
    @NotBlank @Email(message = "A valid email is required") String email,
    @NotBlank(message = "Address is required") String address,
    @Pattern(regexp = "ACTIVE|INACTIVE|ALUMNI", message = "Invalid status") String status
) {
}
