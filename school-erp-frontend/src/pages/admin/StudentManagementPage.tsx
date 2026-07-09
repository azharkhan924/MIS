import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import { StudentForm, type StudentFormValues } from '@/components/forms/StudentForm'
import * as studentService from '@/services/studentService'
import type { Student } from '@/types'
import { ROLE_ACCENT, ALL_GRADES } from '@/utils/roleConfig'

const PAGE_SIZE = 8

export function StudentManagementPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [grade, setGrade] = useState('')
  const [section, setSection] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['students', { search, grade, section, status, page }],
    queryFn: () => studentService.listStudents({ search, grade, section, status, page, pageSize: PAGE_SIZE }),
  })

  const createMutation = useMutation({
    mutationFn: studentService.createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] })
      setModalOpen(false)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<Student> }) => studentService.updateStudent(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] })
      setModalOpen(false)
      setEditing(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: studentService.deleteStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] })
      setDeleteTarget(null)
    },
  })

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(student: Student) {
    setEditing(student)
    setModalOpen(true)
  }

  function handleSubmit(values: StudentFormValues) {
    if (editing) {
      updateMutation.mutate({ id: editing.id, input: { ...values, admissionNo: values.admissionNo || '' } })
    } else {
      createMutation.mutate({ ...values, admissionNo: values.admissionNo || '' })
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Student Management</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">{data?.total ?? 0} students on record</p>
        </div>
        <Button accent={accent} onClick={openCreate}>
          <Plus size={16} /> Add Student
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-faint)]" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search by name, admission no, or email…"
            className="w-full rounded-lg border border-[var(--color-border)] bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--color-border-strong)] focus:bg-white"
          />
        </div>
        <select value={grade} onChange={(e) => { setGrade(e.target.value); setPage(1) }} className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none">
          <option value="">All Grades</option>
          {ALL_GRADES.map((g) => <option key={g} value={g}>Grade {g}</option>)}
        </select>
        <select value={section} onChange={(e) => { setSection(e.target.value); setPage(1) }} className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none">
          <option value="">All Sections</option>
          {['A', 'B', 'C'].map((s) => <option key={s} value={s}>Section {s}</option>)}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none">
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="ALUMNI">Alumni</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No students found" body="Try adjusting your search or filters, or add a new student." />
          </div>
        ) : (
          <>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Admission No.</th>
                  <th className="px-4 py-3 font-medium">Class</th>
                  <th className="px-4 py-3 font-medium">Attendance</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((s) => (
                  <tr key={s.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
                          style={{ backgroundColor: s.photoColor }}
                        >
                          {s.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                        </span>
                        <div>
                          <p className="font-medium text-[var(--color-ink)]">{s.name}</p>
                          <p className="text-xs text-[var(--color-ink-muted)]">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-[var(--font-mono)] text-xs text-[var(--color-ink-muted)]">{s.admissionNo}</td>
                    <td className="px-4 py-3 text-[var(--color-ink)]">Grade {s.grade} - {s.section}</td>
                    <td className="px-4 py-3">
                      <Badge tone={s.attendancePct < 75 ? 'danger' : 'success'}>{s.attendancePct}%</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={s.status === 'ACTIVE' ? 'success' : s.status === 'INACTIVE' ? 'neutral' : 'info'}>
                        {s.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openEdit(s)} className="rounded-lg p-1.5 text-[var(--color-ink-muted)] hover:bg-slate-100">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => setDeleteTarget(s)} className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-between border-t border-[var(--color-border)] px-4 py-3">
              <p className="text-xs text-[var(--color-ink-muted)]">
                Page {page} of {totalPages} · {data.total} students
              </p>
              <div className="flex gap-1">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-ink-muted)] disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-ink-muted)] disabled:opacity-40"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Student' : 'Add Student'} onClose={() => setModalOpen(false)} wide>
          <StudentForm
            defaultValues={editing ?? undefined}
            onSubmit={handleSubmit}
            submitting={createMutation.isPending || updateMutation.isPending}
            accent={accent}
          />
        </Modal>
      )}

      {deleteTarget && (
        <Modal title="Remove Student" onClose={() => setDeleteTarget(null)}>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Are you sure you want to remove <strong className="text-[var(--color-ink)]">{deleteTarget.name}</strong> from
            the student register? This cannot be undone.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget.id)}>
              {deleteMutation.isPending ? 'Removing…' : 'Remove'}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}
