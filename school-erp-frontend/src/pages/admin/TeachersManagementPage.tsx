import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Mail, Phone, Layers, Check, X, FileText, Wallet } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as teacherService from '@/services/teacherService'
import * as sectionService from '@/services/sectionService'
import * as leaveService from '@/services/leaveService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

// Helper to determine role and clean specialization from subjectSpecialization field
function getEmployeeRoleAndSpec(spec: string | undefined): { role: string; cleanSpec: string } {
  if (!spec) return { role: 'Teacher', cleanSpec: 'General' }
  const match = spec.match(/^\[Role:\s*(.*?)\](.*)$/)
  if (match) {
    return { role: match[1], cleanSpec: match[2].trim() || 'General' }
  }
  // Fallback
  if (['Teacher', 'Accountant', 'Librarian', 'Admin', 'Receptionist'].includes(spec)) {
    return { role: spec, cleanSpec: 'General' }
  }
  return { role: 'Teacher', cleanSpec: spec }
}

const EMPLOYEE_ROLE_COLORS: Record<string, string> = {
  Teacher: 'amber',
  Accountant: 'info',
  Librarian: 'purple',
  Admin: 'success',
  Receptionist: 'rose',
}

export function TeachersManagementPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'directory' | 'assignments' | 'leaves' | 'payroll'>('directory')

  // Register Employee modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: 'teacher123',
    role: 'Teacher',
    subjectSpecialization: '',
    phoneNumber: '',
  })

  // Payroll modal state
  const [payrollModalOpen, setPayrollModalOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null)
  const [salaryForm, setSalaryForm] = useState({
    baseSalary: 55000,
    allowances: 7500,
    deductions: 3500,
  })

  // Queries
  const { data: teachers, isLoading: teachersLoading } = useQuery({
    queryKey: ['teachers'],
    queryFn: teacherService.listTeachers,
  })

  const { data: sections, isLoading: sectionsLoading } = useQuery({
    queryKey: ['sections-admin'],
    queryFn: sectionService.listSections,
  })

  const { data: leaves, isLoading: leavesLoading } = useQuery({
    queryKey: ['admin-leaves'],
    queryFn: leaveService.listAllLeaves,
    enabled: activeTab === 'leaves',
  })

  // Mutations
  const createMutation = useMutation({
    mutationFn: () => {
      // Store selected role inside subjectSpecialization field
      const specField = `[Role: ${form.role}] ${form.subjectSpecialization}`
      return teacherService.createTeacher({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        subjectSpecialization: specField,
        phoneNumber: form.phoneNumber,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] })
      setModalOpen(false)
      setForm({
        fullName: '',
        email: '',
        password: 'teacher123',
        role: 'Teacher',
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

  const updateLeaveStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => leaveService.updateLeaveStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-leaves'] })
    },
  })

  function printPaySlip() {
    window.print()
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Employee & Faculty Directory</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Manage registered school staff, role allotments, leave requests, and payroll.</p>
        </div>
        {activeTab === 'directory' && (
          <Button accent={accent} onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Register Employee
          </Button>
        )}
      </div>

      {/* Tabs Switcher */}
      <div className="flex flex-wrap border-b border-[var(--color-border)] gap-1">
        {[
          { id: 'directory', label: 'Employee Directory' },
          { id: 'assignments', label: 'Class Teacher Assignments' },
          { id: 'leaves', label: 'Leave Requests' },
          { id: 'payroll', label: 'Payroll & Salaries' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
                : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* DIRECTORY TAB */}
      {activeTab === 'directory' && (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          {teachersLoading ? (
            <div className="flex justify-center py-16">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
            </div>
          ) : !teachers || teachers.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No employees registered" body="Click the button above to register your first staff member." />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                  <th className="px-4 py-3 font-medium">Employee Name</th>
                  <th className="px-4 py-3 font-medium">Staff ID</th>
                  <th className="px-4 py-3 font-medium">System Role</th>
                  <th className="px-4 py-3 font-medium">Specialization</th>
                  <th className="px-4 py-3 font-medium">Contact Details</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((teacher) => {
                  const { role, cleanSpec } = getEmployeeRoleAndSpec(teacher.subjectSpecialization)
                  return (
                    <tr key={teacher.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--color-ink)]">{teacher.fullName}</div>
                        <div className="text-xs text-[var(--color-ink-muted)]">@{teacher.employeeNo}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[var(--color-ink-muted)]">{teacher.employeeNo}</td>
                      <td className="px-4 py-3">
                        <Badge tone={EMPLOYEE_ROLE_COLORS[role] as any || 'neutral'}>{role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-medium text-[var(--color-ink-muted)]">{cleanSpec}</span>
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
                            if (confirm(`Remove employee ${teacher.fullName}? This will also delete their login account.`)) {
                              deleteMutation.mutate(teacher.id)
                            }
                          }}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 size={13} className="text-rose-600" /> Delete
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* CLASS ASSIGNMENTS TAB */}
      {activeTab === 'assignments' && (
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
                        {(teachers ?? [])
                          .filter((t) => getEmployeeRoleAndSpec(t.subjectSpecialization).role === 'Teacher')
                          .map((t) => (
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

      {/* LEAVE REQUESTS TAB */}
      {activeTab === 'leaves' && (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          {leavesLoading ? (
            <div className="flex justify-center py-16">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
            </div>
          ) : !leaves || leaves.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No leave applications" body="Applications submitted by faculty members will display here." />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                  <th className="px-4 py-3 font-medium">Employee Name</th>
                  <th className="px-4 py-3 font-medium">Leave Period</th>
                  <th className="px-4 py-3 font-medium">Reason / Remarks</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr key={leave.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">{leave.teacherName}</td>
                    <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)]">
                      <div><b>Start:</b> {leave.startDate}</div>
                      <div className="mt-0.5"><b>End:</b> {leave.endDate}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)] max-w-sm truncate">{leave.reason}</td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={
                          leave.status === 'APPROVED'
                            ? 'success'
                            : leave.status === 'REJECTED'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {leave.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {leave.status === 'PENDING' ? (
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => updateLeaveStatusMutation.mutate({ id: leave.id, status: 'APPROVED' })}
                            disabled={updateLeaveStatusMutation.isPending}
                            className="inline-flex items-center gap-1 rounded bg-green-50 border border-green-200 px-2 py-1 text-xs font-semibold text-green-700 hover:bg-green-100 transition"
                          >
                            <Check size={12} /> Approve
                          </button>
                          <button
                            onClick={() => updateLeaveStatusMutation.mutate({ id: leave.id, status: 'REJECTED' })}
                            disabled={updateLeaveStatusMutation.isPending}
                            className="inline-flex items-center gap-1 rounded bg-rose-50 border border-rose-200 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                          >
                            <X size={12} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-[var(--color-ink-faint)] italic">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* PAYROLL & SALARIES TAB */}
      {activeTab === 'payroll' && (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          {teachersLoading ? (
            <div className="flex justify-center py-16">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
            </div>
          ) : !teachers || teachers.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No employees available" body="Register employee directory items to allocate payroll sheets." />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                  <th className="px-4 py-3 font-medium">Employee details</th>
                  <th className="px-4 py-3 font-medium">Base Salary (INR)</th>
                  <th className="px-4 py-3 font-medium">Allowances</th>
                  <th className="px-4 py-3 font-medium">Deductions</th>
                  <th className="px-4 py-3 font-medium">Net salary</th>
                  <th className="px-4 py-3 font-medium text-right">Payroll Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((teacher) => {
                  const { role } = getEmployeeRoleAndSpec(teacher.subjectSpecialization)
                  // Default mock salary mapping
                  const base = role === 'Admin' ? 70000 : role === 'Teacher' ? 55000 : role === 'Accountant' ? 45000 : 35000
                  const allowance = role === 'Admin' ? 10000 : 7500
                  const deduction = 3500
                  const net = base + allowance - deduction

                  return (
                    <tr key={teacher.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--color-ink)]">{teacher.fullName}</div>
                        <div className="text-xs text-[var(--color-ink-muted)]">{role} • {teacher.employeeNo}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[var(--color-ink)]">₹{base.toLocaleString()}</td>
                      <td className="px-4 py-3 font-mono text-xs text-green-600">+₹{allowance.toLocaleString()}</td>
                      <td className="px-4 py-3 font-mono text-xs text-rose-600">-₹{deduction.toLocaleString()}</td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[var(--color-ink)]">₹{net.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setSelectedEmployee({ ...teacher, role, base, allowance, deduction, net })
                            setSalaryForm({ baseSalary: base, allowances: allowance, deductions: deduction })
                            setPayrollModalOpen(true)
                          }}
                        >
                          <FileText size={13} /> Pay Slip
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* REGISTER EMPLOYEE MODAL */}
      {modalOpen && (
        <Modal title="Register School Employee" onClose={() => setModalOpen(false)}>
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Employee Type / Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                >
                  <option value="Teacher">Teacher</option>
                  <option value="Accountant">Accountant</option>
                  <option value="Librarian">Librarian</option>
                  <option value="Admin">Administrator</option>
                  <option value="Receptionist">Receptionist</option>
                </select>
              </div>
              <div>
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
                {createMutation.isPending ? 'Registering…' : 'Register Employee'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* PAYROLL PAY SLIP GENERATOR MODAL */}
      {payrollModalOpen && selectedEmployee && (
        <Modal title="Salary Pay Slip Generator" onClose={() => setPayrollModalOpen(false)}>
          <div className="space-y-5">
            {/* Pay Slip Setup Configuration */}
            <div className="grid grid-cols-3 gap-3 border border-[var(--color-border)] rounded-xl bg-slate-50 p-4 print:hidden">
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Base Salary</label>
                <input
                  type="number"
                  value={salaryForm.baseSalary}
                  onChange={(e) => setSalaryForm((f) => ({ ...f, baseSalary: Number(e.target.value) }))}
                  className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5 text-xs outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Allowances</label>
                <input
                  type="number"
                  value={salaryForm.allowances}
                  onChange={(e) => setSalaryForm((f) => ({ ...f, allowances: Number(e.target.value) }))}
                  className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5 text-xs outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Deductions</label>
                <input
                  type="number"
                  value={salaryForm.deductions}
                  onChange={(e) => setSalaryForm((f) => ({ ...f, deductions: Number(e.target.value) }))}
                  className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5 text-xs outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            {/* Printable Pay Slip Layout */}
            <div className="border border-[var(--color-border)] rounded-xl bg-white p-6 shadow-sm font-sans relative">
              {/* Decorative Corner for formal printable style */}
              <div className="absolute right-0 top-0 w-24 h-24 border-r-2 border-t-2 border-[var(--color-border-strong)] rounded-tr-xl opacity-20 pointer-events-none" />

              {/* Letterhead Header */}
              <div className="text-center border-b border-[var(--color-border)] pb-4 mb-4">
                <div className="flex justify-center items-center gap-2.5 mb-1.5">
                  <img src="/logo.png" alt="Minha Logo" className="h-10 w-10 object-contain" />
                  <div>
                    <h3 className="font-[var(--font-accent)] text-base font-bold text-[#071D3A] tracking-wider uppercase">Minha</h3>
                    <p className="text-[9px] font-semibold tracking-widest text-[#9A7620] uppercase leading-none">International School</p>
                  </div>
                </div>
                <p className="text-[10px] text-[var(--color-ink-muted)]">Shalimar Colony, Mandsaur (M.P.) • info@minhainternationalschool.edu.in</p>
                <div className="mt-2.5 inline-block border border-[var(--color-border-strong)] bg-amber-50 px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#9A7620] rounded-full">
                  Salary Pay Slip
                </div>
              </div>

              {/* Employee & Pay Period Details */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs border-b border-[var(--color-border)] pb-4 mb-4">
                <div>
                  <span className="text-[var(--color-ink-muted)] font-medium">Employee Name:</span>{' '}
                  <span className="font-bold text-[var(--color-ink)]">{selectedEmployee.fullName}</span>
                </div>
                <div>
                  <span className="text-[var(--color-ink-muted)] font-medium">Employee No:</span>{' '}
                  <span className="font-mono font-bold text-[var(--color-ink)]">{selectedEmployee.employeeNo}</span>
                </div>
                <div>
                  <span className="text-[var(--color-ink-muted)] font-medium">Designation / Role:</span>{' '}
                  <span className="font-semibold text-[var(--color-ink)]">{selectedEmployee.role}</span>
                </div>
                <div>
                  <span className="text-[var(--color-ink-muted)] font-medium">Pay Period:</span>{' '}
                  <span className="font-semibold text-[var(--color-ink)]">{new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              {/* Salary Breakdown Table */}
              <div className="grid grid-cols-2 gap-4 text-xs border-b border-[var(--color-border)] pb-4 mb-4">
                <div>
                  <h4 className="font-bold uppercase tracking-wider text-[var(--color-ink-muted)] text-[10px] mb-2 border-b pb-1">Earnings</h4>
                  <div className="space-y-1.5 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span>Base Salary:</span>
                      <span>₹{salaryForm.baseSalary.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-green-600 font-semibold">
                      <span>Allowances:</span>
                      <span>+₹{salaryForm.allowances.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="border-l pl-4">
                  <h4 className="font-bold uppercase tracking-wider text-[var(--color-ink-muted)] text-[10px] mb-2 border-b pb-1">Deductions</h4>
                  <div className="space-y-1.5 font-mono text-[11px]">
                    <div className="flex justify-between text-rose-600">
                      <span>Salary Deductions:</span>
                      <span>-₹{salaryForm.deductions.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Net Pay */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-[var(--color-border)] rounded-lg px-4 py-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Net Pay Distributed</div>
                  <div className="text-xs text-[var(--color-ink-muted)] italic mt-0.5">Rupees in words: Sixty Thousand Only</div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold font-mono text-[var(--color-admin)]">
                    ₹{(salaryForm.baseSalary + salaryForm.allowances - salaryForm.deductions).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Signature Lines */}
              <div className="grid grid-cols-2 gap-8 pt-8 text-[10px] text-[var(--color-ink-muted)]">
                <div>
                  <div className="border-t border-slate-300 pt-1 text-center font-medium">Employee Signature</div>
                </div>
                <div>
                  <div className="border-t border-slate-300 pt-1 text-center font-medium">Authorized Accountant / Principal</div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 print:hidden">
              <Button variant="secondary" onClick={() => setPayrollModalOpen(false)}>
                Cancel
              </Button>
              <Button accent={accent} onClick={printPaySlip}>
                <Wallet size={16} /> Print Pay Slip
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
