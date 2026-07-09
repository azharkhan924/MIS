import { apiClient } from '@/services/apiClient'

export interface EventItem {
  id: string
  title: string
  description: string
  eventDate: string
  location: string
}

export async function listEvents(): Promise<EventItem[]> {
  const { data } = await apiClient.get<EventItem[]>('/events')
  return data
}

export async function createEvent(input: { title: string; description?: string; eventDate: string; location: string }): Promise<EventItem> {
  const { data } = await apiClient.post<EventItem>('/events', input)
  return data
}

export async function deleteEvent(id: string): Promise<void> {
  await apiClient.delete(`/events/${id}`)
}
