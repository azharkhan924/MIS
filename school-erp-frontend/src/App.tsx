import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/hooks/useAuth'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { LoginPage } from '@/pages/auth/LoginPage'
import { LandingPage } from '@/pages/LandingPage'
import { AdminDashboard } from '@/pages/admin/AdminDashboard'
import { StudentManagementPage } from '@/pages/admin/StudentManagementPage'
import { AdminAttendancePage } from '@/pages/admin/AdminAttendancePage'
import { AdminExamsPage } from '@/pages/admin/AdminExamsPage'
import { AdminFeesPage } from '@/pages/admin/AdminFeesPage'
import { AdminComplaintsPage } from '@/pages/admin/AdminComplaintsPage'
import { TeachersManagementPage } from '@/pages/admin/TeachersManagementPage'
import { AdmissionsPage } from '@/pages/admin/AdmissionsPage'
import { NoticeBoardPage } from '@/pages/admin/NoticeBoardPage'
import { EventsPage } from '@/pages/admin/EventsPage'
import { LibraryPage } from '@/pages/admin/LibraryPage'
import { TransportPage } from '@/pages/admin/TransportPage'
import { CertificatesPage } from '@/pages/admin/CertificatesPage'
import { AnalyticsPage } from '@/pages/admin/AnalyticsPage'
import { SettingsPage } from '@/pages/admin/SettingsPage'
import { AuditLogsPage } from '@/pages/admin/AuditLogsPage'
import { TimetableManagerPage } from '@/pages/admin/TimetableManagerPage'

import { TeacherDashboard } from '@/pages/teacher/TeacherDashboard'
import { TeacherAttendancePage } from '@/pages/teacher/TeacherAttendancePage'
import { TeacherMarksPage } from '@/pages/teacher/TeacherMarksPage'
import { TeacherComplaintsPage } from '@/pages/teacher/TeacherComplaintsPage'
import { TeacherHomeworkPage } from '@/pages/teacher/TeacherHomeworkPage'
import { TeacherTimetablePage } from '@/pages/teacher/TeacherTimetablePage'
import { TeacherStudentsPage } from '@/pages/teacher/TeacherStudentsPage'
import { TeacherLeavePage } from '@/pages/teacher/TeacherLeavePage'

import { StudentDashboard } from '@/pages/student/StudentDashboard'
import { StudentAttendancePage } from '@/pages/student/StudentAttendancePage'
import { StudentReportCardsPage } from '@/pages/student/StudentReportCardsPage'
import { StudentComplaintsPage } from '@/pages/student/StudentComplaintsPage'
import { StudentMarksPage } from '@/pages/student/StudentMarksPage'
import { StudentHomeworkPage } from '@/pages/student/StudentHomeworkPage'
import { StudentTimetablePage } from '@/pages/student/StudentTimetablePage'
import { StudentCertificatesPage } from '@/pages/student/StudentCertificatesPage'
import { StudentOnlineExamsPage } from '@/pages/student/StudentOnlineExamsPage'

import { ParentDashboard } from '@/pages/parent/ParentDashboard'
import { ParentAttendancePage } from '@/pages/parent/ParentAttendancePage'
import { ParentReportCardsPage } from '@/pages/parent/ParentReportCardsPage'
import { ParentFeesPage } from '@/pages/parent/ParentFeesPage'
import { ParentComplaintsPage } from '@/pages/parent/ParentComplaintsPage'

import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { NAV_BY_ROLE, homeForRole } from '@/utils/roleConfig'
import type { Role } from '@/types'

function LoginPageRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to={homeForRole(user.role)} replace />
  return <LoginPage />
}

// Auto-generate ComingSoon routes for every nav item not explicitly implemented
function comingSoonRoutesFor(role: Role, implementedPaths: string[]) {
  return NAV_BY_ROLE[role]
    .filter((item) => !implementedPaths.includes(item.path))
    .map((item) => (
      <Route key={item.path} path={item.path} element={<ComingSoonPage moduleName={item.label} />} />
    ))
}

export default function App() {
  const adminPaths = [
    '/admin',
    '/admin/students',
    '/admin/attendance',
    '/admin/exams',
    '/admin/fees',
    '/admin/complaints',
    '/admin/teachers',
    '/admin/admissions',
    '/admin/notices',
    '/admin/events',
    '/admin/library',
    '/admin/transport',
    '/admin/certificates',
    '/admin/analytics',
    '/admin/settings',
    '/admin/audit-logs',
    '/admin/timetable',
  ]

  const teacherPaths = [
    '/teacher',
    '/teacher/attendance',
    '/teacher/marks',
    '/teacher/complaints',
    '/teacher/homework',
    '/teacher/timetable',
    '/teacher/students',
    '/teacher/leave',
  ]

  const studentPaths = [
    '/student',
    '/student/attendance',
    '/student/report-cards',
    '/student/complaints',
    '/student/marks',
    '/student/homework',
    '/student/timetable',
    '/student/certificates',
    '/student/online-exams',
  ]

  const parentPaths = [
    '/parent',
    '/parent/attendance',
    '/parent/report-cards',
    '/parent/fees',
    '/parent/complaints',
    '/parent/marks',
    '/parent/homework',
  ]

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPageRedirect />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allow={['ADMIN']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="students" element={<StudentManagementPage />} />
            <Route path="attendance" element={<AdminAttendancePage />} />
            <Route path="exams" element={<AdminExamsPage />} />
            <Route path="fees" element={<AdminFeesPage />} />
            <Route path="complaints" element={<AdminComplaintsPage />} />
            <Route path="teachers" element={<TeachersManagementPage />} />
            <Route path="admissions" element={<AdmissionsPage />} />
            <Route path="notices" element={<NoticeBoardPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="library" element={<LibraryPage />} />
            <Route path="transport" element={<TransportPage />} />
            <Route path="certificates" element={<CertificatesPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="timetable" element={<TimetableManagerPage />} />
            {comingSoonRoutesFor('ADMIN', adminPaths)}
          </Route>

          <Route
            path="/teacher"
            element={
              <ProtectedRoute allow={['TEACHER']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<TeacherDashboard />} />
            <Route path="attendance" element={<TeacherAttendancePage />} />
            <Route path="marks" element={<TeacherMarksPage />} />
            <Route path="complaints" element={<TeacherComplaintsPage />} />
            <Route path="homework" element={<TeacherHomeworkPage />} />
            <Route path="timetable" element={<TeacherTimetablePage />} />
            <Route path="students" element={<TeacherStudentsPage />} />
            <Route path="leave" element={<TeacherLeavePage />} />
            {comingSoonRoutesFor('TEACHER', teacherPaths)}
          </Route>

          <Route
            path="/student"
            element={
              <ProtectedRoute allow={['STUDENT']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="attendance" element={<StudentAttendancePage />} />
            <Route path="report-cards" element={<StudentReportCardsPage />} />
            <Route path="complaints" element={<StudentComplaintsPage />} />
            <Route path="marks" element={<StudentMarksPage />} />
            <Route path="homework" element={<StudentHomeworkPage />} />
            <Route path="timetable" element={<StudentTimetablePage />} />
            <Route path="certificates" element={<StudentCertificatesPage />} />
            <Route path="online-exams" element={<StudentOnlineExamsPage />} />
            {comingSoonRoutesFor('STUDENT', studentPaths)}
          </Route>

          <Route
            path="/parent"
            element={
              <ProtectedRoute allow={['PARENT']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ParentDashboard />} />
            <Route path="attendance" element={<ParentAttendancePage />} />
            <Route path="report-cards" element={<ParentReportCardsPage />} />
            <Route path="fees" element={<ParentFeesPage />} />
            <Route path="complaints" element={<ParentComplaintsPage />} />
            <Route path="marks" element={<StudentMarksPage isParent />} />
            <Route path="homework" element={<StudentHomeworkPage isParent />} />
            {comingSoonRoutesFor('PARENT', parentPaths)}
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
