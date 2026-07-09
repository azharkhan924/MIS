import { apiClient } from '@/services/apiClient'
import type { NoticeItem } from '@/types'

export async function listNotices(): Promise<NoticeItem[]> {
  const { data } = await apiClient.get<NoticeItem[]>('/notices')
  return data
}

export async function createNotice(input: { title: string; body: string; category: string; audience: string }): Promise<NoticeItem> {
  const { data } = await apiClient.post<NoticeItem>('/notices', input)
  return data
}

export async function deleteNotice(id: string): Promise<void> {
  await apiClient.delete(`/notices/${id}`)
}
