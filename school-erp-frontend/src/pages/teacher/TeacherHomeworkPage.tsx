import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Calendar } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as homeworkService from '@/services/homeworkService'
import { ROLE_ACCENT, ALL_GRADES } from '@/utils/roleConfig'

export function TeacherHomeworkPage() {
  const accent = ROLE_ACCENT.TEACHER.accent
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    subject: '',
    title: '',
    dueDate: new Date().toISOString().slice(0, 10),
    grade: 'Nursery',
    status: 'Pending',
  })

  const { data: homeworkList, isLoading } = useQuery({
    queryKey: ['homework'],
    queryFn: homeworkService.listAllHomework,
  })

  const createMutation = useMutation({
    mutationFn: () => homeworkService.createHomework(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] })
      setModalOpen(false)
      setForm({
        subject: '',
        title: '',
        dueDate: new Date().toISOString().slice(0, 10),
        grade: 'Nursery',
        status: 'Pending',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => homeworkService.deleteHomework(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] })
    },
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Classroom Homework</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Assign tasks to grades, track due dates and submission statuses.</p>
        </div>
        <Button accent={accent} onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Assign Homework
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-teacher)] border-t-transparent" />
          </div>
        ) : !homeworkList || homeworkList.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No homework assigned" body="Assign your first classroom homework above." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Subject</th>
                <th className="px-4 py-3 font-medium">Assignment Details</th>
                <th className="px-4 py-3 font-medium">Target Grade</th>
                <th className="px-4 py-3 font-medium">Due Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {homeworkList.map((hw) => (
                <tr key={hw.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">{hw.subject}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{hw.title}</td>
                  <td className="px-4 py-3">
                    <Badge tone="info">Grade {hw.grade}</Badge>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1 font-mono text-xs"><Calendar size={12} /> {hw.dueDate}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={hw.status === 'Graded' ? 'success' : hw.status === 'Submitted' ? 'info' : 'warning'}>
                      {hw.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        if (confirm(`Remove assignment "${hw.title}"?`)) {
                          deleteMutation.mutate(hw.id)
                        }
                      }}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 size={13} className="text-rose-600" /> Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title="Assign Homework" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Subject</label>
                <input
                  required
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="e.g. Mathematics"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-teacher)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Target Grade</label>
                <select
                  value={form.grade}
                  onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                >
                  {ALL_GRADES.map((g) => <option key={g} value={g}>Grade {g}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Due Date</label>
                <input
                  type="date"
                  required
                  value={form.dueDate}
                  onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-teacher)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Graded">Graded</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Homework Description / Title</label>
              <textarea
                required
                rows={3}
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="E.g., Complete Exercises on page 104"
                className="w-full rounded-lg border border-[var(--color-border)] p-3 text-sm outline-none focus:border-[var(--color-teacher)] resize-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Assigning…' : 'Assign Homework'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
