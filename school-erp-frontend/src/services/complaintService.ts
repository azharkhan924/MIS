import type { ComplaintItem } from '@/types'
import { apiClient } from '@/services/apiClient'

export async function submitComplaint(input: { category: string; subject: string; description: string }): Promise<ComplaintItem> {
  const { data } = await apiClient.post<ComplaintItem>('/complaints', input)
  return data
}

export async function listMyComplaints(): Promise<ComplaintItem[]> {
  const { data } = await apiClient.get<ComplaintItem[]>('/complaints/mine')
  return data
}

export async function listAllComplaints(): Promise<ComplaintItem[]> {
  const { data } = await apiClient.get<ComplaintItem[]>('/complaints')
  return data
}

export async function updateComplaintStatus(id: string, status: ComplaintItem['status'], resolutionNotes?: string): Promise<ComplaintItem> {
  const { data } = await apiClient.patch<ComplaintItem>(`/complaints/${id}/status`, { status, resolutionNotes })
  return data
}
