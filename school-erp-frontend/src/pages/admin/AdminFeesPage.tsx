import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as feeService from '@/services/feeService'
import * as sectionService from '@/services/sectionService'
import * as studentService from '@/services/studentService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function AdminFeesPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [sectionId, setSectionId] = useState('')
  const [form, setForm] = useState({ term: 'Term 2', feeType: 'Tuition', amount: 28000, dueDate: new Date().toISOString().slice(0, 10) })

  const { data: invoices, isLoading } = useQuery({ queryKey: ['fees'], queryFn: feeService.listAllFees })
  const { data: sections } = useQuery({ queryKey: ['sections'], queryFn: sectionService.listSections })

  useEffect(() => {
    if (!sectionId && sections?.length) setSectionId(sections[0].id)
  }, [sections, sectionId])

  const selectedSection = sections?.find((sec) => sec.id === sectionId)

  const { data: sectionStudents } = useQuery({
    queryKey: ['section-students-for-fees', selectedSection?.grade, selectedSection?.section],
    queryFn: () => studentService.listStudents({ grade: selectedSection!.grade, section: selectedSection!.section, pageSize: 100 }),
    enabled: modalOpen && !!selectedSection,
  })

  const createMutation = useMutation({
    mutationFn: () => {
      const studentIds = (sectionStudents?.items ?? []).map((s) => s.id)
      return feeService.createInvoices({ ...form, studentIds })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fees'] })
      setModalOpen(false)
    },
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Fee Management</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Create invoices for a section, track payments.</p>
        </div>
        <Button accent={accent} onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Create Invoices
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
          </div>
        ) : !invoices || invoices.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No invoices yet" body="Create your first batch of fee invoices above." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Fee Type</th>
                <th className="px-4 py-3 font-medium">Term</th>
                <th className="px-4 py-3 font-medium text-right">Amount</th>
                <th className="px-4 py-3 font-medium">Due Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-[var(--color-ink)]">{inv.studentName}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{inv.feeType}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{inv.term}</td>
                  <td className="px-4 py-3 text-right text-[var(--color-ink)]">₹{inv.amount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{inv.dueDate}</td>
                  <td className="px-4 py-3">
                    <Badge tone={inv.status === 'PAID' ? 'success' : inv.overdue ? 'danger' : 'warning'}>
                      {inv.status === 'PAID' ? 'Paid' : inv.overdue ? 'Overdue' : 'Pending'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title="Create Fee Invoices" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Section</label>
              <select
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
              >
                {(sections ?? []).map((s) => <option key={s.id} value={s.id}>Grade {s.grade} - {s.section}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Fee Type</label>
                <input
                  value={form.feeType}
                  onChange={(e) => setForm((f) => ({ ...f, feeType: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Term</label>
                <input
                  value={form.term}
                  onChange={(e) => setForm((f) => ({ ...f, term: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Amount (₹)</label>
                <input
                  type="number"
                  min={1}
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Due Date</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Creating…' : 'Create Invoices'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
