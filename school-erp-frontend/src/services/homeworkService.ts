import { apiClient } from '@/services/apiClient'
import type { HomeworkItem } from '@/types'

export async function listAllHomework(): Promise<HomeworkItem[]> {
  const { data } = await apiClient.get<HomeworkItem[]>('/homework')
  return data
}

export async function listHomeworkByGrade(grade: string): Promise<HomeworkItem[]> {
  const { data } = await apiClient.get<HomeworkItem[]>(`/homework/grade/${grade}`)
  return data
}

export async function createHomework(input: { subject: string; title: string; dueDate: string; grade: string; status: string }): Promise<HomeworkItem> {
  const { data } = await apiClient.post<HomeworkItem>('/homework', input)
  return data
}

export async function deleteHomework(id: string): Promise<void> {
  await apiClient.delete(`/homework/${id}`)
}
