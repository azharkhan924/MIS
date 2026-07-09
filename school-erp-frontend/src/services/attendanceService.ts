import type { SectionAttendance, StudentAttendanceSummary, AttendanceMarkStatus } from '@/types'
import { apiClient } from '@/services/apiClient'

export interface MarkAttendanceEntry {
  studentId: string
  status: Exclude<AttendanceMarkStatus, 'UNMARKED'>
  remarks?: string
}

export async function getSectionAttendance(sectionId: string, date: string): Promise<SectionAttendance> {
  const { data } = await apiClient.get<SectionAttendance>(`/attendance/section/${sectionId}`, { params: { date } })
  return data
}

export async function markAttendance(sectionId: string, date: string, entries: MarkAttendanceEntry[]): Promise<SectionAttendance> {
  const { data } = await apiClient.post<SectionAttendance>('/attendance/mark', { sectionId, date, entries })
  return data
}

export async function getStudentAttendance(studentId: string, from?: string, to?: string): Promise<StudentAttendanceSummary> {
  const { data } = await apiClient.get<StudentAttendanceSummary>(`/attendance/student/${studentId}`, { params: { from, to } })
  return data
}
