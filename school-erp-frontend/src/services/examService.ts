import type { Exam } from '@/types'
import { apiClient } from '@/services/apiClient'

export async function listExams(grade?: string): Promise<Exam[]> {
  const { data } = await apiClient.get<Exam[]>('/exams', { params: grade ? { grade } : {} })
  return data
}

export async function createExam(input: { name: string; term: string; grade: string; examDate: string }): Promise<Exam> {
  const { data } = await apiClient.post<Exam>('/exams', input)
  return data
}

export async function publishExam(examId: string): Promise<Exam> {
  const { data } = await apiClient.post<Exam>(`/exams/${examId}/publish`)
  return data
}
