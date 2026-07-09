import { apiClient } from '@/services/apiClient'
import type { Student } from '@/types'

export async function listPendingAdmissions(): Promise<Student[]> {
  const { data } = await apiClient.get<Student[]>('/admissions')
  return data
}

export async function approveAdmission(id: string): Promise<Student> {
  const { data } = await apiClient.post<Student>(`/admissions/${id}/approve`, {})
  return data
}

export async function rejectAdmission(id: string): Promise<void> {
  await apiClient.post(`/admissions/${id}/reject`, {})
}
