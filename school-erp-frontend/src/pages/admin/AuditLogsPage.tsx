import { useQuery } from '@tanstack/react-query'
import { User } from 'lucide-react'
import { EmptyState } from '@/components/ui/Primitives'
import * as auditLogService from '@/services/auditLogService'

export function AuditLogsPage() {
  const { data: logs, isLoading } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: auditLogService.listAuditLogs,
  })

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">System Audit Logs</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Real-time tracking of administrative activities and student modifications.</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
          </div>
        ) : !logs || logs.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No logs found" body="Logs will appear here as administrative actions occur." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">Actor</th>
                <th className="px-4 py-3 font-medium">Action type</th>
                <th className="px-4 py-3 font-medium">Impacted Target</th>
                <th className="px-4 py-3 font-medium">Description</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const date = new Date(log.createdAt).toLocaleString('en-IN')
                return (
                  <tr key={log.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-[var(--color-ink-muted)]">{date}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-[var(--color-ink)] font-semibold">
                        <User size={13} className="text-slate-400" /> @{log.actorUsername}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-semibold uppercase text-indigo-700 bg-indigo-50 px-2 py-1 rounded">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--color-ink-muted)] text-xs">
                      {log.entityType && (
                        <span>{log.entityType} ({log.entityId?.slice(0, 8)})</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)] max-w-sm truncate">{log.details || '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
