import { apiClient } from '@/services/apiClient'

export async function getSystemSettings(): Promise<Record<string, string>> {
  const { data } = await apiClient.get<Record<string, string>>('/settings')
  return data
}

export async function updateSystemSettings(settings: Record<string, string>): Promise<Record<string, string>> {
  const { data } = await apiClient.post<Record<string, string>>('/settings', settings)
  return data
}
