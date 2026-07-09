import type { Role } from '@/types'
import {
  LayoutDashboard, Users, GraduationCap, UserCog, ClipboardList,
  CalendarCheck, BookOpen, FileText, Wallet, Megaphone, CalendarDays,
  Library, Bus, MessageSquareWarning, Award, BarChart3, Settings,
  ScrollText, ClipboardCheck, UserCheck,
} from 'lucide-react'
import type { ComponentType } from 'react'

export interface NavItem {
  label: string
  path: string
  icon: ComponentType<{ size?: number; className?: string }>
}

export const ROLE_ACCENT: Record<Role, { accent: string; soft: string; label: string }> = {
  ADMIN: { accent: 'var(--color-admin)', soft: 'var(--color-admin-soft)', label: 'Admin Portal' },
  TEACHER: { accent: 'var(--color-teacher)', soft: 'var(--color-teacher-soft)', label: 'Teacher Portal' },
  STUDENT: { accent: 'var(--color-student)', soft: 'var(--color-student-soft)', label: 'Student Portal' },
  PARENT: { accent: 'var(--color-parent)', soft: 'var(--color-parent-soft)', label: 'Parent Portal' },
}

export const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  ADMIN: [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'Students', path: '/admin/students', icon: GraduationCap },
    { label: 'Teachers', path: '/admin/teachers', icon: UserCog },
    { label: 'Admissions', path: '/admin/admissions', icon: ClipboardList },
    { label: 'Attendance', path: '/admin/attendance', icon: CalendarCheck },
    { label: 'Examinations', path: '/admin/exams', icon: BookOpen },
    { label: 'Timetables', path: '/admin/timetable', icon: CalendarDays },
    { label: 'Fee Management', path: '/admin/fees', icon: Wallet },
    { label: 'Notice Board', path: '/admin/notices', icon: Megaphone },
    { label: 'Events', path: '/admin/events', icon: CalendarDays },
    { label: 'Library', path: '/admin/library', icon: Library },
    { label: 'Transport', path: '/admin/transport', icon: Bus },
    { label: 'Complaints', path: '/admin/complaints', icon: MessageSquareWarning },
    { label: 'Certificates', path: '/admin/certificates', icon: Award },
    { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: ScrollText },
  ],
  TEACHER: [
    { label: 'Dashboard', path: '/teacher', icon: LayoutDashboard },
    { label: 'Attendance', path: '/teacher/attendance', icon: CalendarCheck },
    { label: 'Marks Entry', path: '/teacher/marks', icon: ClipboardCheck },
    { label: 'Homework', path: '/teacher/homework', icon: BookOpen },
    { label: 'Class Timetable', path: '/teacher/timetable', icon: CalendarDays },
    { label: 'Student List', path: '/teacher/students', icon: Users },
    { label: 'Complaints', path: '/teacher/complaints', icon: MessageSquareWarning },
    { label: 'Leave Request', path: '/teacher/leave', icon: FileText },
  ],
  STUDENT: [
    { label: 'Dashboard', path: '/student', icon: LayoutDashboard },
    { label: 'Attendance', path: '/student/attendance', icon: UserCheck },
    { label: 'Marks', path: '/student/marks', icon: ClipboardCheck },
    { label: 'Homework', path: '/student/homework', icon: BookOpen },
    { label: 'Report Cards', path: '/student/report-cards', icon: FileText },
    { label: 'Online Exams', path: '/student/online-exams', icon: ClipboardCheck },
    { label: 'Timetable', path: '/student/timetable', icon: CalendarDays },
    { label: 'Certificates', path: '/student/certificates', icon: Award },
    { label: 'Complaints', path: '/student/complaints', icon: MessageSquareWarning },
  ],
  PARENT: [
    { label: 'Dashboard', path: '/parent', icon: LayoutDashboard },
    { label: 'Attendance', path: '/parent/attendance', icon: UserCheck },
    { label: 'Marks', path: '/parent/marks', icon: ClipboardCheck },
    { label: 'Fees', path: '/parent/fees', icon: Wallet },
    { label: 'Homework', path: '/parent/homework', icon: BookOpen },
    { label: 'Report Cards', path: '/parent/report-cards', icon: FileText },
    { label: 'Complaints', path: '/parent/complaints', icon: MessageSquareWarning },
  ],
}

export function homeForRole(role: Role) {
  return { ADMIN: '/admin', TEACHER: '/teacher', STUDENT: '/student', PARENT: '/parent' }[role]
}

export const ALL_GRADES = ['Nursery', 'LKG', 'UKG', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']

