package com.minha.erp.service;

import com.minha.erp.dto.marks.ExamRequest;
import com.minha.erp.dto.marks.ExamResponse;
import com.minha.erp.entity.Exam;
import com.minha.erp.entity.SchoolClass;
import com.minha.erp.exception.BadRequestException;
import com.minha.erp.repository.ExamRepository;
import com.minha.erp.repository.SchoolClassRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ExamService {

    private final ExamRepository examRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final AuditService auditService;

    public ExamService(ExamRepository examRepository, SchoolClassRepository schoolClassRepository, AuditService auditService) {
        this.examRepository = examRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.auditService = auditService;
    }

    @Transactional
    public ExamResponse create(ExamRequest request, String actorUsername) {
        SchoolClass schoolClass = schoolClassRepository.findByGradeLabel(request.grade())
            .orElseThrow(() -> new BadRequestException("No such grade: " + request.grade()));

        Exam exam = new Exam(request.name(), request.term(), schoolClass, LocalDate.parse(request.examDate()));
        Exam saved = examRepository.save(exam);
        auditService.log(actorUsername, "EXAM_CREATE", "Exam", saved.getId().toString(), saved.getName(), null);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ExamResponse> list(String grade) {
        List<Exam> exams = grade != null && !grade.isBlank()
            ? schoolClassRepository.findByGradeLabel(grade)
                .map(sc -> examRepository.findBySchoolClass_IdOrderByExamDateDesc(sc.getId()))
                .orElse(List.of())
            : examRepository.findAllByOrderByExamDateDesc();
        return exams.stream().map(this::toResponse).toList();
    }

    private ExamResponse toResponse(Exam exam) {
        return new ExamResponse(
            exam.getId().toString(), exam.getName(), exam.getTerm(),
            exam.getSchoolClass().getGradeLabel(), exam.getExamDate().toString(), exam.isPublished()
        );
    }
}
