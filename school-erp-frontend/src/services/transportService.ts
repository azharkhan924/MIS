import { apiClient } from '@/services/apiClient'

export interface TransportRoute {
  id: string
  routeNo: string
  driverName: string
  driverPhone: string
  stops: string
  status: string
}

export async function listTransportRoutes(): Promise<TransportRoute[]> {
  const { data } = await apiClient.get<TransportRoute[]>('/transport')
  return data
}

export async function createTransportRoute(input: { routeNo: string; driverName: string; driverPhone: string; stops: string; status: string }): Promise<TransportRoute> {
  const { data } = await apiClient.post<TransportRoute>('/transport', input)
  return data
}

export async function deleteTransportRoute(id: string): Promise<void> {
  await apiClient.delete(`/transport/${id}`)
}
