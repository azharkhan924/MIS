import { apiClient } from '@/services/apiClient'

export interface AnalyticsSummary {
  totalStudents: number
  totalTeachers: number
  totalClasses: number
  totalSections: number
  openComplaints: number
  totalFeesTarget: number
  totalFeesCollected: number
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const { data } = await apiClient.get<AnalyticsSummary>('/analytics')
  return data
}
