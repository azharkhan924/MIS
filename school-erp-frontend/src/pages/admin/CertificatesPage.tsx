import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Award, Calendar } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as certificateService from '@/services/certificateService'
import * as studentService from '@/services/studentService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function CertificatesPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [form, setForm] = useState({
    title: '',
    issueDate: new Date().toISOString().slice(0, 10),
    description: '',
  })

  const { data: students } = useQuery({
    queryKey: ['students-for-certs'],
    queryFn: () => studentService.listStudents({ pageSize: 100 }),
  })

  const { data: certs, isLoading } = useQuery({
    queryKey: ['certificates', selectedStudentId],
    queryFn: () => certificateService.listCertificatesForStudent(selectedStudentId),
    enabled: !!selectedStudentId,
  })

  // Set first student as selected initially
  if (!selectedStudentId && students?.items?.length) {
    setSelectedStudentId(students.items[0].id)
  }

  const createMutation = useMutation({
    mutationFn: () => certificateService.issueCertificate({ ...form, studentId: selectedStudentId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates', selectedStudentId] })
      setModalOpen(false)
      setForm({
        title: '',
        issueDate: new Date().toISOString().slice(0, 10),
        description: '',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => certificateService.revokeCertificate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates', selectedStudentId] })
    },
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Student Certificates</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Issue academic excellence, sports achievement, and behavior certificates.</p>
        </div>
        <Button accent={accent} onClick={() => setModalOpen(true)} disabled={!selectedStudentId}>
          <Plus size={16} /> Issue Certificate
        </Button>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
        <label className="text-sm font-medium text-[var(--color-ink-muted)]">Select Student:</label>
        <select
          value={selectedStudentId}
          onChange={(e) => setSelectedStudentId(e.target.value)}
          className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none"
        >
          {(students?.items ?? []).map((s) => (
            <option key={s.id} value={s.id}>{s.name} (Grade {s.grade} - {s.section})</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
          </div>
        ) : !certs || certs.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No certificates issued" body="Choose a student above and issue their first certificate." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Certificate Title</th>
                <th className="px-4 py-3 font-medium">Issue Date</th>
                <th className="px-4 py-3 font-medium">Description / Notes</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {certs.map((cert) => (
                <tr key={cert.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
                      <Award size={15} className="text-amber-500" />
                      {cert.title}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1 font-mono text-xs"><Calendar size={12} /> {cert.issueDate}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)] max-w-xs truncate">{cert.description || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        if (confirm(`Revoke certificate "${cert.title}"?`)) {
                          deleteMutation.mutate(cert.id)
                        }
                      }}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 size={13} className="text-rose-600" /> Revoke
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title="Issue Student Certificate" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Certificate Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="E.g., Academic Excellence Awards"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Issue Date</label>
              <input
                type="date"
                required
                value={form.issueDate}
                onChange={(e) => setForm((f) => ({ ...f, issueDate: e.target.value }))}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Description / Notes</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Add certificate description (optional)..."
                className="w-full rounded-lg border border-[var(--color-border)] p-3 text-sm outline-none focus:border-[var(--color-admin)] resize-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Issuing…' : 'Issue Certificate'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
