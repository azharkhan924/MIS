package com.minha.erp.config;

import com.minha.erp.entity.*;
import com.minha.erp.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final TeacherRepository teacherRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final SectionRepository sectionRepository;
    private final PasswordEncoder passwordEncoder;
    private final SubjectRepository subjectRepository;
    private final ExamRepository examRepository;
    private final NoticeRepository noticeRepository;
    private final HomeworkRepository homeworkRepository;
    private final TimetableEntryRepository timetableEntryRepository;
    private final EventRepository eventRepository;
    private final BookRepository bookRepository;
    private final TransportRouteRepository transportRouteRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final SystemSettingRepository systemSettingRepository;
    private final StudentRepository studentRepository;
    private final ParentRepository parentRepository;

    public DataSeeder(
        UserRepository userRepository,
        TeacherRepository teacherRepository,
        SchoolClassRepository schoolClassRepository,
        SectionRepository sectionRepository,
        PasswordEncoder passwordEncoder,
        SubjectRepository subjectRepository,
        ExamRepository examRepository,
        NoticeRepository noticeRepository,
        HomeworkRepository homeworkRepository,
        TimetableEntryRepository timetableEntryRepository,
        EventRepository eventRepository,
        BookRepository bookRepository,
        TransportRouteRepository transportRouteRepository,
        LeaveRequestRepository leaveRequestRepository,
        SystemSettingRepository systemSettingRepository,
        StudentRepository studentRepository,
        ParentRepository parentRepository
    ) {
        this.userRepository = userRepository;
        this.teacherRepository = teacherRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.sectionRepository = sectionRepository;
        this.passwordEncoder = passwordEncoder;
        this.subjectRepository = subjectRepository;
        this.examRepository = examRepository;
        this.noticeRepository = noticeRepository;
        this.homeworkRepository = homeworkRepository;
        this.timetableEntryRepository = timetableEntryRepository;
        this.eventRepository = eventRepository;
        this.bookRepository = bookRepository;
        this.transportRouteRepository = transportRouteRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.systemSettingRepository = systemSettingRepository;
        this.studentRepository = studentRepository;
        this.parentRepository = parentRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return; // already seeded
        }

        // --- Classes & Sections (Grades Nursery-12, Sections A/B/C) ---
        for (String grade : List.of("Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12")) {
            SchoolClass schoolClass = schoolClassRepository.save(new SchoolClass(grade));
            for (String label : List.of("A", "B", "C")) {
                sectionRepository.save(new Section(label, schoolClass));
            }
        }
        Section grade9SectionB = sectionRepository.findBySchoolClass_GradeLabelAndLabel("9", "B").orElseThrow();

        // --- Admin ---
        User admin = new User("admin", "gulnaz.baig@minhaschool.edu", passwordEncoder.encode("admin123"), "Gulnaz Baig", Role.ADMIN);
        userRepository.save(admin);

        // --- Teacher (class teacher of Grade 9 - B) ---
        User teacherUser = new User("teacher", "r.bhatia@minhaschool.edu", passwordEncoder.encode("teacher123"), "Rahul Bhatia", Role.TEACHER);
        userRepository.save(teacherUser);
        Teacher teacher = teacherRepository.save(new Teacher(teacherUser, "MIS-EMP-0001", "Mathematics", "+91 9876500001"));
        grade9SectionB.setClassTeacher(teacher);
        sectionRepository.save(grade9SectionB);

        // --- Student ---
        User studentUser = new User("student", "ahmed.khan@minhaschool.edu", passwordEncoder.encode("student123"), "Ahmed Khan", Role.STUDENT);
        userRepository.save(studentUser);
        Student student = new Student("MIS-STU-0014", "Ahmed Khan", Gender.MALE, LocalDate.of(2010, 5, 15), "ahmed.khan@minhaschool.edu", "Shalimar Colony, Mandsaur", "Imran Khan", "+91 7470724809", grade9SectionB, LocalDate.now().minusYears(2));
        student.setUser(studentUser);
        studentRepository.save(student);

        // --- Parent (Guardian) ---
        User parentUser = new User("parent", "imran.khan@gmail.com", passwordEncoder.encode("parent123"), "Imran Khan", Role.PARENT);
        userRepository.save(parentUser);
        Parent parent = new Parent(parentUser, "+91 7470724809");
        parentRepository.save(parent);

        // Link student and parent
        student.getGuardians().add(parent);
        studentRepository.save(student);

        // --- Subjects ---
        List<Subject> subjects = List.of(
            subjectRepository.save(new Subject("Mathematics", "MATH")),
            subjectRepository.save(new Subject("Science", "SCI")),
            subjectRepository.save(new Subject("English", "ENG")),
            subjectRepository.save(new Subject("Social Studies", "SOC")),
            subjectRepository.save(new Subject("Hindi", "HIN"))
        );

        // --- Exams ---
        SchoolClass grade9 = schoolClassRepository.findByGradeLabel("9").orElseThrow();
        Exam midTerm = new Exam("Mid-Term Examination", "Term 1", grade9, LocalDate.now().minusDays(10));
        midTerm.setPublished(true);
        examRepository.save(midTerm);

        Exam finalExam = new Exam("Final Examination", "Term 1", grade9, LocalDate.now().plusMonths(1));
        examRepository.save(finalExam);

        // --- Notices ---
        noticeRepository.save(new Notice("Annual Sports Day 2026", "Sports Day will be held on July 18. All students must wear their physical education uniforms.", "Event", LocalDate.now(), "ADMIN,TEACHER,STUDENT,PARENT"));
        noticeRepository.save(new Notice("Mid-Term Results Published", "Mid-term examination report cards have been released. Parents are requested to review them.", "Exam", LocalDate.now().minusDays(1), "ADMIN,TEACHER,STUDENT,PARENT"));

        // --- Homework ---
        homeworkRepository.save(new Homework("Mathematics", "Chapter 7 — Quadratic Equations Exercises 1 to 5", LocalDate.now().plusDays(1), "9", "Pending"));
        homeworkRepository.save(new Homework("Science", "Lab Report — Photosynthesis Experiment Summary", LocalDate.now().plusDays(3), "9", "Pending"));

        // --- Timetable ---
        timetableEntryRepository.save(new TimetableEntry("Monday", "08:30 AM", "Mathematics", grade9SectionB, "Room 204"));
        timetableEntryRepository.save(new TimetableEntry("Monday", "10:00 AM", "Science", grade9SectionB, "Lab 2"));
        timetableEntryRepository.save(new TimetableEntry("Tuesday", "08:30 AM", "English", grade9SectionB, "Room 204"));

        // --- Events ---
        eventRepository.save(new Event("Independence Day Celebration", "Flag hoisting ceremony followed by cultural programs.", LocalDate.now().plusMonths(1), "School Playground"));
        eventRepository.save(new Event("Parent-Teacher Association Meeting", "PTA meeting to discuss term plans and updates.", LocalDate.now().plusDays(5), "School Auditorium"));

        // --- Books ---
        bookRepository.save(new Book("Introduction to Algorithms", "Thomas H. Cormen", "9780262033848", "AVAILABLE"));
        bookRepository.save(new Book("A Brief History of Time", "Stephen Hawking", "9780553380163", "BORROWED"));

        // --- Transport ---
        transportRouteRepository.save(new TransportRoute("Route 4", "Rajesh Sharma", "+91 9988776655", "Vijay Nagar, Palasia, Geeta Bhawan", "ACTIVE"));
        transportRouteRepository.save(new TransportRoute("Route 9", "Satnam Singh", "+91 9988776611", "Rajwada, Mhow, Rau", "ACTIVE"));

        // --- Leave Requests ---
        leaveRequestRepository.save(new LeaveRequest(teacher, LocalDate.now().plusDays(10), LocalDate.now().plusDays(12), "Family function in hometown", "PENDING"));
        leaveRequestRepository.save(new LeaveRequest(teacher, LocalDate.now().minusDays(5), LocalDate.now().minusDays(4), "Medical checkup", "APPROVED"));

        // --- Settings ---
        systemSettingRepository.save(new SystemSetting("schoolName", "Minha International School"));
        systemSettingRepository.save(new SystemSetting("schoolAddress", "12/4 MG Road, Indore, MP, India"));
        systemSettingRepository.save(new SystemSetting("schoolPhone", "+91 98765 00001"));
        systemSettingRepository.save(new SystemSetting("schoolEmail", "contact@minhaschool.edu"));
        systemSettingRepository.save(new SystemSetting("currentTerm", "Term 1"));
        systemSettingRepository.save(new SystemSetting("academicYear", "2026-2027"));
    }
}
