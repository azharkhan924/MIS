import type { ReportCard, SubjectRoster } from '@/types'
import { apiClient } from '@/services/apiClient'

export interface MarkEntry {
  studentId: string
  marksObtained: number
  maxMarks: number
}

export async function getRoster(examId: string, subjectId: string, sectionId: string): Promise<SubjectRoster> {
  const { data } = await apiClient.get<SubjectRoster>('/marks/roster', { params: { examId, subjectId, sectionId } })
  return data
}

export async function enterMarks(examId: string, subjectId: string, entries: MarkEntry[]): Promise<SubjectRoster> {
  const { data } = await apiClient.post<SubjectRoster>('/marks', { examId, subjectId, entries })
  return data
}

export async function getReportCard(studentId: string, examId: string): Promise<ReportCard> {
  const { data } = await apiClient.get<ReportCard>(`/marks/report-card/${studentId}/${examId}`)
  return data
}
