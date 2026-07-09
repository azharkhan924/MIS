package com.minha.erp.mapper;

import com.minha.erp.dto.student.StudentResponse;
import com.minha.erp.entity.Gender;
import com.minha.erp.entity.Student;
import com.minha.erp.entity.StudentStatus;

public final class StudentMapper {

    private StudentMapper() {
    }

    public static StudentResponse toResponse(Student student) {
        return new StudentResponse(
            student.getId().toString(),
            student.getAdmissionNo(),
            student.getFullName(),
            student.getSection().getSchoolClass().getGradeLabel(),
            student.getSection().getLabel(),
            toDisplayGender(student.getGender()),
            student.getDob().toString(),
            student.getGuardianName(),
            student.getGuardianPhone(),
            student.getEmail(),
            student.getAddress(),
            student.getAttendancePct(),
            student.getStatus().name(),
            student.getJoinedOn().toString()
        );
    }

    public static String toDisplayGender(Gender gender) {
        return switch (gender) {
            case MALE -> "Male";
            case FEMALE -> "Female";
            case OTHER -> "Other";
        };
    }

    public static Gender toEntityGender(String display) {
        return switch (display) {
            case "Male" -> Gender.MALE;
            case "Female" -> Gender.FEMALE;
            default -> Gender.OTHER;
        };
    }

    public static StudentStatus toEntityStatus(String status) {
        return StudentStatus.valueOf(status);
    }
}
