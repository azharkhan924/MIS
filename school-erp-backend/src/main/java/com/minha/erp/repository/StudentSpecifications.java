package com.minha.erp.repository;

import com.minha.erp.entity.Student;
import com.minha.erp.entity.StudentStatus;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class StudentSpecifications {

    private StudentSpecifications() {
    }

    public static Specification<Student> withFilters(String search, String grade, String section, String status) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isBlank()) {
                String like = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("fullName")), like),
                    cb.like(cb.lower(root.get("admissionNo")), like),
                    cb.like(cb.lower(root.get("email")), like)
                ));
            }

            if (grade != null && !grade.isBlank()) {
                predicates.add(cb.equal(root.get("section").get("schoolClass").get("gradeLabel"), grade));
            }

            if (section != null && !section.isBlank()) {
                predicates.add(cb.equal(root.get("section").get("label"), section));
            }

            if (status != null && !status.isBlank()) {
                predicates.add(cb.equal(root.get("status"), StudentStatus.valueOf(status)));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
