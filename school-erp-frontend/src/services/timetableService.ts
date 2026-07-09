import { apiClient } from '@/services/apiClient'

export interface TimetableEntry {
  id: string
  dayOfWeek: string
  time: string
  subject: string
  sectionId: string
  gradeSectionLabel: string
  room: string
  teacherId: string | null
  teacherName: string | null
}

export async function getTimetableBySection(sectionId: string): Promise<TimetableEntry[]> {
  const { data } = await apiClient.get<TimetableEntry[]>(`/timetable/section/${sectionId}`)
  return data
}

export async function createTimetableEntry(input: {
  dayOfWeek: string; time: string; subject: string; sectionId: string; room: string; teacherId?: string
}): Promise<TimetableEntry> {
  const { data } = await apiClient.post<TimetableEntry>('/timetable', input)
  return data
}

export async function deleteTimetableEntry(id: string): Promise<void> {
  await apiClient.delete(`/timetable/${id}`)
}

export async function updateTimetableEntry(id: string, input: {
  dayOfWeek: string; time: string; subject: string; sectionId: string; room: string; teacherId?: string
}): Promise<TimetableEntry> {
  const { data } = await apiClient.put<TimetableEntry>(`/timetable/${id}`, input)
  return data
}
