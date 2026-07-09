# Task List - Phase 2 Implementation

## Backend Setup (Entities, Repositories, DTOs, Services, Controllers)
- [x] Implement Entities: Notice, Homework, TimetableEntry, Event, Book, TransportRoute, Certificate, LeaveRequest
- [x] Implement Repositories: NoticeRepository, HomeworkRepository, TimetableEntryRepository, EventRepository, BookRepository, TransportRouteRepository, CertificateRepository, LeaveRequestRepository
- [x] Implement DTOs
- [x] Implement Services & Access Control
- [x] Implement Controllers:
  - [x] TeacherController & TeacherService (Admin teacher management, teacher student list)
  - [x] AdmissionController (Manage pending students)
  - [x] NoticeController (Create/view announcements)
  - [x] HomeworkController (Assign/view homework)
  - [x] TimetableController (Schedule/view timetable)
  - [x] EventController (School events)
  - [x] LibraryController (Books log)
  - [x] TransportController (Bus routes)
  - [x] CertificateController (Generate/view certificates)
  - [x] LeaveController (Teacher leave requests)
  - [x] AuditLogController (System logs for admin)
  - [x] AnalyticsController (School stats & analytics)
  - [x] SettingsController (School settings)

## Frontend Setup (Services, Components, Pages)
- [x] Implement frontend services: `noticeService`, `homeworkService`, `timetableService`, `eventService`, `libraryService`, `transportService`, `certificateService`, `leaveService`, `auditLogService`, `analyticsService`
- [x] Implement Admin Pages:
  - [x] TeachersManagementPage (`/admin/teachers`)
  - [x] AdmissionsPage (`/admin/admissions`)
  - [x] NoticeBoardPage (`/admin/notices`)
  - [x] EventsPage (`/admin/events`)
  - [x] LibraryPage (`/admin/library`)
  - [x] TransportPage (`/admin/transport`)
  - [x] CertificatesPage (`/admin/certificates`)
  - [x] AnalyticsPage (`/admin/analytics`)
  - [x] SettingsPage (`/admin/settings`)
  - [x] AuditLogsPage (`/admin/audit-logs`)
- [x] Implement Teacher Pages:
  - [x] TeacherHomeworkPage (`/teacher/homework`)
  - [x] TeacherTimetablePage (`/teacher/timetable`)
  - [x] TeacherStudentsPage (`/teacher/students`)
  - [x] TeacherLeavePage (`/teacher/leave`)
- [x] Implement Student Pages:
  - [x] StudentMarksPage (`/student/marks`)
  - [x] StudentHomeworkPage (`/student/homework`)
  - [x] StudentTimetablePage (`/student/timetable`)
  - [x] StudentCertificatesPage (`/student/certificates`)
- [x] Implement Parent Pages:
  - [x] ParentMarksPage (`/parent/marks`)
  - [x] ParentHomeworkPage (`/parent/homework`)
- [x] Update Router (`App.tsx`) to mount all implemented pages instead of ComingSoonPage

## Verification & Restart
- [x] Run backend tests (`mvn test`)
- [x] Restart servers and verify all pages work
