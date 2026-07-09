import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Calendar } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as leaveService from '@/services/leaveService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function TeacherLeavePage() {
  const accent = ROLE_ACCENT.TEACHER.accent
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    reason: '',
    status: 'PENDING',
  })

  const { data: leaves, isLoading } = useQuery({
    queryKey: ['my-leaves'],
    queryFn: leaveService.listMyLeaves,
  })

  const createMutation = useMutation({
    mutationFn: () => leaveService.applyLeave(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-leaves'] })
      setModalOpen(false)
      setForm({
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date().toISOString().slice(0, 10),
        reason: '',
        status: 'PENDING',
      })
    },
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Leave Applications</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Apply for leave and track your status.</p>
        </div>
        <Button accent={accent} onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Apply for Leave
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-teacher)] border-t-transparent" />
          </div>
        ) : !leaves || leaves.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No leaves applied yet" body="Any leave requests you submit will show up here." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Start Date</th>
                <th className="px-4 py-3 font-medium">End Date</th>
                <th className="px-4 py-3 font-medium">Reason</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">
                    <span className="inline-flex items-center gap-1 font-mono text-xs"><Calendar size={12} /> {leave.startDate}</span>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1 font-mono text-xs"><Calendar size={12} /> {leave.endDate}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-[var(--color-ink-muted)] max-w-md truncate">{leave.reason}</td>
                  <td className="px-4 py-3">
                    <Badge tone={leave.status === 'APPROVED' ? 'success' : leave.status === 'REJECTED' ? 'danger' : 'warning'}>
                      {leave.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title="Apply for Leave" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Start Date</label>
                <input
                  type="date"
                  required
                  value={form.startDate}
                  onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-teacher)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">End Date</label>
                <input
                  type="date"
                  required
                  value={form.endDate}
                  onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-teacher)]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Reason for Leave</label>
              <textarea
                required
                rows={3}
                value={form.reason}
                onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                placeholder="Enter details of your request..."
                className="w-full rounded-lg border border-[var(--color-border)] p-3 text-sm outline-none focus:border-[var(--color-teacher)] resize-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Submitting…' : 'Submit Application'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
