import type { Subject } from '@/types'
import { apiClient } from '@/services/apiClient'

export async function listSubjects(): Promise<Subject[]> {
  const { data } = await apiClient.get<Subject[]>('/subjects')
  return data
}
