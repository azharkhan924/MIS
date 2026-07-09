import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Mail, Phone, Layers } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as teacherService from '@/services/teacherService'
import * as sectionService from '@/services/sectionService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function TeachersManagementPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'directory' | 'assignments'>('directory')

  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: 'teacher123',
    subjectSpecialization: '',
    phoneNumber: '',
  })

  const { data: teachers, isLoading: teachersLoading } = useQuery({
    queryKey: ['teachers'],
    queryFn: teacherService.listTeachers,
  })

  const { data: sections, isLoading: sectionsLoading } = useQuery({
    queryKey: ['sections-admin'],
    queryFn: sectionService.listSections,
  })

  const createMutation = useMutation({
    mutationFn: () => teacherService.createTeacher(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] })
      setModalOpen(false)
      setForm({
        fullName: '',
        email: '',
        password: 'teacher123',
        subjectSpecialization: '',
        phoneNumber: '',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => teacherService.deleteTeacher(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] })
      queryClient.invalidateQueries({ queryKey: ['sections-admin'] })
    },
  })

  const assignMutation = useMutation({
    mutationFn: ({ sectionId, teacherId }: { sectionId: string; teacherId: string | null }) =>
      sectionService.assignClassTeacher(sectionId, teacherId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sections-admin'] })
    },
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Faculty & Class Assignments</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Manage registered teachers and assign them as class teachers of grade sections.</p>
        </div>
        {activeTab === 'directory' && (
          <Button accent={accent} onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Add Teacher
          </Button>
        )}
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-[var(--color-border)]">
        <button
          onClick={() => setActiveTab('directory')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'directory'
              ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Faculty Directory
        </button>
        <button
          onClick={() => setActiveTab('assignments')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'assignments'
              ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Class Teacher Assignments
        </button>
      </div>

      {activeTab === 'directory' ? (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          {teachersLoading ? (
            <div className="flex justify-center py-16">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
            </div>
          ) : !teachers || teachers.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No teachers registered" body="Click the button above to register your first teacher." />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                  <th className="px-4 py-3 font-medium">Teacher Name</th>
                  <th className="px-4 py-3 font-medium">Employee ID</th>
                  <th className="px-4 py-3 font-medium">Specialization</th>
                  <th className="px-4 py-3 font-medium">Contact Details</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((teacher) => (
                  <tr key={teacher.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[var(--color-ink)]">{teacher.fullName}</div>
                      <div className="text-xs text-[var(--color-ink-muted)]">@{teacher.employeeNo}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--color-ink-muted)]">{teacher.employeeNo}</td>
                    <td className="px-4 py-3">
                      <Badge tone="info">{teacher.subjectSpecialization || 'General'}</Badge>
                    </td>
                    <td className="px-4 py-3 space-y-0.5 text-xs text-[var(--color-ink-muted)]">
                      <div className="flex items-center gap-1"><Mail size={12} className="text-slate-400" /> {teacher.email}</div>
                      {teacher.phoneNumber && (
                        <div className="flex items-center gap-1"><Phone size={12} className="text-slate-400" /> {teacher.phoneNumber}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="secondary"
                        onClick={() => {
                          if (confirm(`Remove teacher ${teacher.fullName}? This will also delete their login account.`)) {
                            deleteMutation.mutate(teacher.id)
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 size={13} className="text-rose-600" /> Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          {sectionsLoading || teachersLoading ? (
            <div className="flex justify-center py-16">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
            </div>
          ) : !sections || sections.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No class sections configured" body="Make sure your classes and sections are initialized in database." />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                  <th className="px-4 py-3 font-medium">Class Section</th>
                  <th className="px-4 py-3 font-medium">Assigned Class Teacher</th>
                  <th className="px-4 py-3 font-medium text-right">Assign Class Teacher</th>
                </tr>
              </thead>
              <tbody>
                {sections.map((section) => (
                  <tr key={section.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-[var(--color-ink)] flex items-center gap-1.5">
                      <Layers size={14} className="text-slate-400" />
                      Grade {section.grade} - {section.section}
                    </td>
                    <td className="px-4 py-3">
                      {section.classTeacherName ? (
                        <Badge tone="success">{section.classTeacherName}</Badge>
                      ) : (
                        <span className="text-xs text-[var(--color-ink-faint)] italic">No teacher assigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        value={section.classTeacherId || ''}
                        onChange={(e) => {
                          const val = e.target.value
                          assignMutation.mutate({
                            sectionId: section.id,
                            teacherId: val === '' ? null : val,
                          })
                        }}
                        className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-2 py-1.5 text-xs outline-none focus:border-[var(--color-admin)]"
                      >
                        <option value="">Unassigned (None)</option>
                        {(teachers ?? []).map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.fullName} ({t.employeeNo})
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {modalOpen && (
        <Modal title="Register New Teacher" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Full Name</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                placeholder="E.g., Rahul Bhatia"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="r.bhatia@minhaschool.edu"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Password</label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Employee ID</label>
                <input
                  disabled
                  value="Auto-generated"
                  className="w-full rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none text-[var(--color-ink-muted)] cursor-not-allowed"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Subject Specialization</label>
                <input
                  value={form.subjectSpecialization}
                  onChange={(e) => setForm((f) => ({ ...f, subjectSpecialization: e.target.value }))}
                  placeholder="e.g. Mathematics"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Phone Number</label>
              <input
                value={form.phoneNumber}
                onChange={(e) => setForm((f) => ({ ...f, phoneNumber: e.target.value }))}
                placeholder="E.g., +91 9876543210"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Registering…' : 'Register Faculty'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
