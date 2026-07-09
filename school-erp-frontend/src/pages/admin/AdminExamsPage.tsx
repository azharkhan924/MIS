import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Send, CheckCircle2 } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as examService from '@/services/examService'
import { ROLE_ACCENT, ALL_GRADES } from '@/utils/roleConfig'

export function AdminExamsPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ name: '', term: '', grade: 'Nursery', examDate: new Date().toISOString().slice(0, 10) })

  const { data: exams, isLoading } = useQuery({ queryKey: ['exams'], queryFn: () => examService.listExams() })

  const createMutation = useMutation({
    mutationFn: () => examService.createExam(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] })
      setModalOpen(false)
      setForm({ name: '', term: '', grade: 'Nursery', examDate: new Date().toISOString().slice(0, 10) })
    },
  })

  const publishMutation = useMutation({
    mutationFn: (examId: string) => examService.publishExam(examId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['exams'] }),
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Examinations</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Create exams and publish results once marks are entered.</p>
        </div>
        <Button accent={accent} onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Create Exam
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
          </div>
        ) : !exams || exams.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No exams yet" body="Create your first exam to start entering marks." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Exam</th>
                <th className="px-4 py-3 font-medium">Term</th>
                <th className="px-4 py-3 font-medium">Grade</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((exam) => (
                <tr key={exam.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-[var(--color-ink)]">{exam.name}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{exam.term}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">Grade {exam.grade}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{exam.examDate}</td>
                  <td className="px-4 py-3">
                    <Badge tone={exam.published ? 'success' : 'neutral'}>{exam.published ? 'Published' : 'Draft'}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!exam.published && (
                      <Button
                        variant="secondary"
                        onClick={() => publishMutation.mutate(exam.id)}
                        disabled={publishMutation.isPending}
                      >
                        <Send size={14} /> Publish
                      </Button>
                    )}
                    {exam.published && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <CheckCircle2 size={14} /> Visible to students
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title="Create Exam" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Exam Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Mid-Term Examination"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Term</label>
              <input
                required
                value={form.term}
                onChange={(e) => setForm((f) => ({ ...f, term: e.target.value }))}
                placeholder="Term 1"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Grade</label>
                <select
                  value={form.grade}
                  onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                >
                  {ALL_GRADES.map((g) => <option key={g} value={g}>Grade {g}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Exam Date</label>
                <input
                  type="date"
                  required
                  value={form.examDate}
                  onChange={(e) => setForm((f) => ({ ...f, examDate: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Creating…' : 'Create Exam'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
