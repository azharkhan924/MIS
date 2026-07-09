import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Check, X, Calendar } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import * as admissionService from '@/services/admissionService'

export function AdmissionsPage() {
  const queryClient = useQueryClient()

  const { data: pending, isLoading } = useQuery({
    queryKey: ['pending-admissions'],
    queryFn: admissionService.listPendingAdmissions,
  })

  const approveMutation = useMutation({
    mutationFn: (id: string) => admissionService.approveAdmission(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-admissions'] })
    },
  })

  const rejectMutation = useMutation({
    mutationFn: (id: string) => admissionService.rejectAdmission(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-admissions'] })
    },
  })

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Pending Admissions</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Review and approve incoming student admission applications.</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
          </div>
        ) : !pending || pending.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No pending applications" body="All incoming student registrations have been processed." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Student Info</th>
                <th className="px-4 py-3 font-medium">Target Section</th>
                <th className="px-4 py-3 font-medium">Guardian Details</th>
                <th className="px-4 py-3 font-medium">Date Applied</th>
                <th className="px-4 py-3 font-medium text-right">Review Action</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((app) => (
                <tr key={app.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[var(--color-ink)]">{app.name}</div>
                    <div className="text-xs text-[var(--color-ink-muted)]">Admin No: {app.admissionNo} · {app.gender}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="info">Grade {app.grade} - {app.section}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)]">
                    <div className="font-medium text-[var(--color-ink)]">{app.guardianName}</div>
                    <div>Phone: {app.guardianPhone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)]">
                    <div className="flex items-center gap-1"><Calendar size={12} /> {app.joinedOn || '—'}</div>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <Button
                      accent="#059669"
                      onClick={() => approveMutation.mutate(app.id)}
                      disabled={approveMutation.isPending || rejectMutation.isPending}
                    >
                      <Check size={14} /> Approve
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        if (confirm(`Reject admission application for ${app.name}?`)) {
                          rejectMutation.mutate(app.id)
                        }
                      }}
                      disabled={approveMutation.isPending || rejectMutation.isPending}
                    >
                      <X size={14} className="text-rose-600" /> Reject
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
