package com.minha.erp.service;

import com.minha.erp.dto.marks.*;
import com.minha.erp.entity.*;
import com.minha.erp.exception.BadRequestException;
import com.minha.erp.exception.ResourceNotFoundException;
import com.minha.erp.mapper.GradeCalculator;
import com.minha.erp.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class MarkService {

    private final MarkRepository markRepository;
    private final ExamRepository examRepository;
    private final SubjectRepository subjectRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final AccessControlService accessControlService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public MarkService(
        MarkRepository markRepository,
        ExamRepository examRepository,
        SubjectRepository subjectRepository,
        StudentRepository studentRepository,
        UserRepository userRepository,
        AccessControlService accessControlService,
        AuditService auditService,
        NotificationService notificationService
    ) {
        this.markRepository = markRepository;
        this.examRepository = examRepository;
        this.subjectRepository = subjectRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.accessControlService = accessControlService;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    @Transactional
    public SubjectRosterResponse enterMarks(EnterMarksRequest request, String actorUsername) {
        Exam exam = examRepository.findById(UUID.fromString(request.examId()))
            .orElseThrow(() -> new ResourceNotFoundException("Exam not found: " + request.examId()));
        Subject subject = subjectRepository.findById(UUID.fromString(request.subjectId()))
            .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + request.subjectId()));

        String sectionId = null;
        for (EnterMarksRequest.Entry entry : request.entries()) {
            if (entry.marksObtained() > entry.maxMarks()) {
                throw new BadRequestException("Marks obtained cannot exceed max marks for one or more students.");
            }
            UUID studentId = UUID.fromString(entry.studentId());
            Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
            sectionId = student.getSection().getId().toString();

            Mark mark = markRepository.findByExam_IdAndSubject_IdAndStudent_Id(exam.getId(), subject.getId(), studentId)
                .map(existing -> {
                    existing.setMarksObtained(entry.marksObtained());
                    existing.setMaxMarks(entry.maxMarks());
                    return existing;
                })
                .orElseGet(() -> new Mark(exam, subject, student, entry.marksObtained(), entry.maxMarks()));

            markRepository.save(mark);
        }

        auditService.log(actorUsername, "MARKS_ENTER", "Exam", exam.getId().toString(),
            request.entries().size() + " marks entered for " + subject.getName(), null);

        return getSubjectRosterForSection(request.examId(), request.subjectId(), sectionId);
    }

    @Transactional(readOnly = true)
    public SubjectRosterResponse getSubjectRosterForSection(String examId, String subjectId, String sectionId) {
        Subject subject = subjectRepository.findById(UUID.fromString(subjectId))
            .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + subjectId));

        if (sectionId == null) {
            return new SubjectRosterResponse(examId, subjectId, subject.getName(), List.of());
        }

        List<Student> students = studentRepository.findBySection_IdOrderByFullNameAsc(UUID.fromString(sectionId));
        List<Mark> marks = markRepository.findByExam_IdAndSubject_IdAndStudent_Section_Id(
            UUID.fromString(examId), UUID.fromString(subjectId), UUID.fromString(sectionId));

        Map<UUID, Mark> byStudent = marks.stream().collect(Collectors.toMap(m -> m.getStudent().getId(), m -> m));

        List<SubjectRosterResponse.RosterEntry> entries = students.stream()
            .map(s -> {
                Mark m = byStudent.get(s.getId());
                return new SubjectRosterResponse.RosterEntry(
                    s.getId().toString(), s.getFullName(), s.getAdmissionNo(),
                    m != null ? m.getMarksObtained() : null,
                    m != null ? m.getMaxMarks() : null
                );
            })
            .toList();

        return new SubjectRosterResponse(examId, subjectId, subject.getName(), entries);
    }

    @Transactional(readOnly = true)
    public ReportCardResponse getReportCard(UUID studentId, UUID examId, String actorUsername) {
        accessControlService.assertCanViewStudent(studentId, actorUsername);

        Student student = studentRepository.findById(studentId)
            .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        Exam exam = examRepository.findById(examId)
            .orElseThrow(() -> new ResourceNotFoundException("Exam not found: " + examId));

        if (!exam.isPublished() && !isStaff(actorUsername)) {
            throw new BadRequestException("This exam's results have not been published yet.");
        }

        List<Mark> studentMarks = markRepository.findByExam_IdAndStudent_Id(examId, studentId);

        List<SubjectMarkResponse> subjectMarks = studentMarks.stream()
            .map(m -> {
                double pct = m.getMaxMarks() == 0 ? 0 : (m.getMarksObtained() / m.getMaxMarks()) * 100;
                return new SubjectMarkResponse(
                    m.getSubject().getId().toString(), m.getSubject().getName(),
                    m.getMarksObtained(), m.getMaxMarks(),
                    Math.round(pct * 10) / 10.0, GradeCalculator.gradeFor(pct)
                );
            })
            .toList();

        double totalObtained = studentMarks.stream().mapToDouble(Mark::getMarksObtained).sum();
        double totalMax = studentMarks.stream().mapToDouble(Mark::getMaxMarks).sum();
        double overallPct = totalMax == 0 ? 0 : (totalObtained / totalMax) * 100;

        // Rank within section: compare total percentage across all students who have any marks for this exam.
        List<Mark> sectionMarks = markRepository.findByExam_IdAndStudent_Section_Id(examId, student.getSection().getId());
        Map<UUID, double[]> totalsByStudent = new HashMap<>(); // [obtained, max]
        for (Mark m : sectionMarks) {
            double[] t = totalsByStudent.computeIfAbsent(m.getStudent().getId(), k -> new double[2]);
            t[0] += m.getMarksObtained();
            t[1] += m.getMaxMarks();
        }
        List<Map.Entry<UUID, Double>> ranked = totalsByStudent.entrySet().stream()
            .map(e -> Map.entry(e.getKey(), e.getValue()[1] == 0 ? 0.0 : (e.getValue()[0] / e.getValue()[1]) * 100))
            .sorted((a, b) -> Double.compare(b.getValue(), a.getValue()))
            .toList();

        Integer rank = null;
        for (int i = 0; i < ranked.size(); i++) {
            if (ranked.get(i).getKey().equals(studentId)) {
                rank = i + 1;
                break;
            }
        }

        return new ReportCardResponse(
            studentId.toString(), student.getFullName(), examId.toString(), exam.getName(), exam.getTerm(),
            subjectMarks, totalObtained, totalMax, Math.round(overallPct * 10) / 10.0, GradeCalculator.gradeFor(overallPct),
            rank, ranked.isEmpty() ? null : ranked.size()
        );
    }

    @Transactional
    public ExamResponse publishExam(UUID examId, String actorUsername) {
        Exam exam = examRepository.findById(examId)
            .orElseThrow(() -> new ResourceNotFoundException("Exam not found: " + examId));
        exam.setPublished(true);
        examRepository.save(exam);
        auditService.log(actorUsername, "EXAM_PUBLISH", "Exam", exam.getId().toString(), exam.getName(), null);

        // Notify every guardian whose child has marks recorded for this exam.
        Map<UUID, double[]> totalsByStudent = new HashMap<>(); // [obtained, max]
        Map<UUID, Student> studentsById = new HashMap<>();
        for (Mark m : markRepository.findByExam_Id(examId)) {
            double[] t = totalsByStudent.computeIfAbsent(m.getStudent().getId(), k -> new double[2]);
            t[0] += m.getMarksObtained();
            t[1] += m.getMaxMarks();
            studentsById.put(m.getStudent().getId(), m.getStudent());
        }
        totalsByStudent.forEach((studentId, totals) -> {
            Student student = studentsById.get(studentId);
            double pct = totals[1] == 0 ? 0 : (totals[0] / totals[1]) * 100;
            String guardianEmail = student.getGuardians().stream().findFirst().map(p -> p.getUser().getEmail()).orElse(null);
            notificationService.notifyResultPublished(
                student.getGuardianName(), student.getGuardianPhone(), guardianEmail,
                student.getFullName(), exam.getName(), pct, GradeCalculator.gradeFor(pct)
            );
        });

        return new ExamResponse(
            exam.getId().toString(), exam.getName(), exam.getTerm(),
            exam.getSchoolClass().getGradeLabel(), exam.getExamDate().toString(), exam.isPublished()
        );
    }

    private boolean isStaff(String username) {
        return userRepository.findByUsernameIgnoreCase(username)
            .map(u -> u.getRole() == Role.ADMIN || u.getRole() == Role.TEACHER)
            .orElse(false);
    }
}
