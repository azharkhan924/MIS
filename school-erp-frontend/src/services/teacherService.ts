import { apiClient } from '@/services/apiClient'
import type { Student, SectionInfo } from '@/types'

export interface TeacherInfo {
  id: string
  username?: string
  fullName: string
  email: string
  employeeNo?: string
  subjectSpecialization?: string
  phoneNumber?: string
}

export interface TeacherAvailability {
  id: string
  fullName: string
  subjectSpecialization: string | null
  busy: boolean
  busyWith: string | null
  busySection: string | null
}

export async function listTeachers(): Promise<TeacherInfo[]> {
  const { data } = await apiClient.get<TeacherInfo[]>('/teachers')
  return data
}

export async function createTeacher(input: Omit<TeacherInfo, 'id'> & { password?: string }): Promise<TeacherInfo> {
  const { data } = await apiClient.post<TeacherInfo>('/teachers', input)
  return data
}

export async function deleteTeacher(id: string): Promise<void> {
  await apiClient.delete(`/teachers/${id}`)
}

export async function getMySections(): Promise<SectionInfo[]> {
  const { data } = await apiClient.get<SectionInfo[]>('/teachers/my-sections')
  return data
}

export async function getMyClassStudents(sectionId?: string): Promise<Student[]> {
  const { data } = await apiClient.get<Student[]>('/teachers/my-students', {
    params: { sectionId },
  })
  return data
}

export async function getTeacherAvailability(dayOfWeek: string, time: string): Promise<TeacherAvailability[]> {
  const { data } = await apiClient.get<TeacherAvailability[]>('/teachers/availability', {
    params: { dayOfWeek, time }
  })
  return data
}
