import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import * as complaintService from '@/services/complaintService'

const CATEGORIES = ['Bullying', 'Infrastructure', 'Teacher', 'Transport', 'Fees', 'Academic', 'General']
const STATUS_TONE = { OPEN: 'danger', ASSIGNED: 'warning', RESOLVED: 'success', CLOSED: 'neutral' } as const

export function ComplaintSubmitAndTrack({ accent }: { accent: string }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({ category: CATEGORIES[0], subject: '', description: '' })

  const { data: myComplaints, isLoading } = useQuery({ queryKey: ['my-complaints'], queryFn: complaintService.listMyComplaints })

  const submitMutation = useMutation({
    mutationFn: () => complaintService.submitComplaint(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-complaints'] })
      setForm({ category: CATEGORIES[0], subject: '', description: '' })
    },
  })

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
        <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Submit a Complaint</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submitMutation.mutate()
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Subject</label>
              <input
                required
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                placeholder="Brief summary"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Description</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="What happened, when, and where"
              className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
            />
          </div>
          <div className="flex justify-end">
            <Button accent={accent} type="submit" disabled={submitMutation.isPending}>
              <Send size={14} /> {submitMutation.isPending ? 'Submitting…' : 'Submit Complaint'}
            </Button>
          </div>
        </form>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
        <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">My Complaints</h3>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" style={{ color: accent }} />
          </div>
        ) : !myComplaints || myComplaints.length === 0 ? (
          <EmptyState title="No complaints yet" body="Anything you submit will show up here with its status." />
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {myComplaints.map((c) => (
              <li key={c.id} className="py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-ink)]">{c.subject}</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">{c.category} · {new Date(c.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge>
                </div>
                {c.resolutionNotes && (
                  <p className="mt-1.5 text-xs text-[var(--color-ink-muted)]">Resolution: {c.resolutionNotes}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
