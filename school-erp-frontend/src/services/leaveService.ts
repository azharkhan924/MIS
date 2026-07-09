import { apiClient } from '@/services/apiClient'

export interface LeaveRequestItem {
  id: string
  teacherId: string
  teacherName: string
  startDate: string
  endDate: string
  reason: string
  status: string
}

export async function listAllLeaves(): Promise<LeaveRequestItem[]> {
  const { data } = await apiClient.get<LeaveRequestItem[]>('/leave')
  return data
}

export async function listLeavesForTeacher(teacherId: string): Promise<LeaveRequestItem[]> {
  const { data } = await apiClient.get<LeaveRequestItem[]>(`/leave/teacher/${teacherId}`)
  return data
}

export async function listMyLeaves(): Promise<LeaveRequestItem[]> {
  const { data } = await apiClient.get<LeaveRequestItem[]>('/leave/mine')
  return data
}

export async function applyLeave(input: { startDate: string; endDate: string; reason: string; status: string }): Promise<LeaveRequestItem> {
  const { data } = await apiClient.post<LeaveRequestItem>('/leave', input)
  return data
}

export async function updateLeaveStatus(id: string, status: string): Promise<LeaveRequestItem> {
  const { data } = await apiClient.patch<LeaveRequestItem>(`/leave/${id}/status?status=${status}`, {})
  return data
}
