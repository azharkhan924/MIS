import type { SectionInfo } from '@/types'
import { apiClient } from '@/services/apiClient'

export async function listSections(): Promise<SectionInfo[]> {
  const { data } = await apiClient.get<SectionInfo[]>('/sections')
  return data
}

export async function assignClassTeacher(sectionId: string, teacherId: string | null): Promise<SectionInfo> {
  const { data } = await apiClient.put<SectionInfo>(`/sections/${sectionId}/class-teacher`, null, {
    params: { teacherId },
  })
  return data
}
