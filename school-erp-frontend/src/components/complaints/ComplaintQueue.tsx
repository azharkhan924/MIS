import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Badge, EmptyState, Button } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as complaintService from '@/services/complaintService'
import type { ComplaintItem } from '@/types'

const STATUS_TONE = { OPEN: 'danger', ASSIGNED: 'warning', RESOLVED: 'success', CLOSED: 'neutral' } as const
const STATUSES: ComplaintItem['status'][] = ['OPEN', 'ASSIGNED', 'RESOLVED', 'CLOSED']

export function ComplaintQueue({ accent }: { accent: string }) {
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState<ComplaintItem | null>(null)
  const [status, setStatus] = useState<ComplaintItem['status']>('OPEN')
  const [notes, setNotes] = useState('')

  const { data: complaints, isLoading } = useQuery({ queryKey: ['all-complaints'], queryFn: complaintService.listAllComplaints })

  const updateMutation = useMutation({
    mutationFn: () => complaintService.updateComplaintStatus(selected!.id, status, notes || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-complaints'] })
      setSelected(null)
    },
  })

  function openComplaint(c: ComplaintItem) {
    setSelected(c)
    setStatus(c.status)
    setNotes(c.resolutionNotes ?? '')
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" style={{ color: accent }} />
        </div>
      ) : !complaints || complaints.length === 0 ? (
        <div className="p-6">
          <EmptyState title="No complaints yet" body="Submitted complaints from students, parents, and staff will show up here." />
        </div>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
              <th className="px-4 py-3 font-medium">Subject</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Raised By</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map((c) => (
              <tr key={c.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-[var(--color-ink)]">{c.subject}</td>
                <td className="px-4 py-3 text-[var(--color-ink-muted)]">{c.category}</td>
                <td className="px-4 py-3 text-[var(--color-ink-muted)]">{c.raisedByName} · {c.raisedByRole}</td>
                <td className="px-4 py-3">
                  <Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="secondary" onClick={() => openComplaint(c)}>Manage</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selected && (
        <Modal title={selected.subject} onClose={() => setSelected(null)}>
          <div className="space-y-4">
            <p className="text-sm text-[var(--color-ink-muted)]">{selected.description}</p>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ComplaintItem['status'])}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Resolution Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What was done to address this"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
              <Button accent={accent} onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
