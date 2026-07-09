import { apiClient } from '@/services/apiClient'

export interface AuditLogItem {
  id: string
  actorUsername: string
  action: string
  entityType?: string
  entityId?: string
  details?: string
  ipAddress?: string
  createdAt: string
}

export async function listAuditLogs(): Promise<AuditLogItem[]> {
  const { data } = await apiClient.get<AuditLogItem[]>('/audit-logs')
  return data
}
