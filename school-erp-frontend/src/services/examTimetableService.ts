import { apiClient } from '@/services/apiClient'

export interface ExamTimetableEntry {
  id: string
  examId: string
  examName: string
  subject: string
  examDate: string
  time: string
  room: string
}

export async function getExamTimetable(examId: string): Promise<ExamTimetableEntry[]> {
  const { data } = await apiClient.get<ExamTimetableEntry[]>(`/exam-timetable/exam/${examId}`)
  return data
}

export async function createExamTimetableEntry(input: {
  examId: string
  subject: string
  examDate: string
  time: string
  room: string
}): Promise<ExamTimetableEntry> {
  const { data } = await apiClient.post<ExamTimetableEntry>('/exam-timetable', input)
  return data
}

export async function deleteExamTimetableEntry(id: string): Promise<void> {
  await apiClient.delete(`/exam-timetable/${id}`)
}
