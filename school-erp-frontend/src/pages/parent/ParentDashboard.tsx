import { useEffect, useState } from 'react'
import { UserCheck, Wallet, ClipboardCheck, MessageSquareWarning } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Badge, EmptyState } from '@/components/ui/Primitives'
import { TrendBarChart } from '@/components/charts/TrendCharts'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import { useAuth } from '@/hooks/useAuth'
import * as studentService from '@/services/studentService'
import * as attendanceService from '@/services/attendanceService'
import * as feeService from '@/services/feeService'
import * as complaintService from '@/services/complaintService'
import type { Student, StudentAttendanceSummary, FeeInvoice, ComplaintItem } from '@/types'

export function ParentDashboard() {
  const { user } = useAuth()
  const accent = ROLE_ACCENT.PARENT

  const [children, setChildren] = useState<Student[]>([])
  const [attendance, setAttendance] = useState<StudentAttendanceSummary | null>(null)
  const [fees, setFees] = useState<FeeInvoice[]>([])
  const [complaints, setComplaints] = useState<ComplaintItem[]>([])

  useEffect(() => {
    studentService.getMyChildren().then(setChildren).catch(() => {})
    complaintService.listMyComplaints().then(setComplaints).catch(() => {})
  }, [])

  useEffect(() => {
    if (children.length > 0) {
      const firstChild = children[0]
      attendanceService.getStudentAttendance(firstChild.id).then(setAttendance).catch(() => {})
      feeService.listFeesForStudent(firstChild.id).then(setFees).catch(() => {})
    }
  }, [children])

  const pendingFees = fees.filter((f) => f.status === 'PENDING')
  const totalPending = pendingFees.reduce((s, f) => s + f.amount, 0)
  const overdueFees = pendingFees.filter((f) => f.overdue)
  const openComplaints = complaints.filter((c) => c.status === 'OPEN' || c.status === 'ASSIGNED')

  const firstChild = children[0]

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
        <p className="text-sm text-[var(--color-ink-muted)]">Welcome,</p>
        <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--color-ink)]">{user?.name}</h2>
        {firstChild && (
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Parent of {firstChild.name}, Grade {firstChild.grade} - {firstChild.section}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Attendance"
          value={attendance ? `${attendance.attendancePct}%` : '—'}
          delta={attendance && attendance.attendancePct >= 75 ? 'Healthy' : 'Needs attention'}
          trend={attendance && attendance.attendancePct >= 75 ? 'up' : 'down'}
          icon={UserCheck}
          accent={accent.accent}
          soft={accent.soft}
        />
        <StatCard
          label="Fee Due"
          value={totalPending > 0 ? `₹${totalPending.toLocaleString('en-IN')}` : '₹0'}
          delta={overdueFees.length > 0 ? `${overdueFees.length} overdue` : pendingFees.length > 0 ? `${pendingFees.length} pending` : 'All paid'}
          trend={totalPending > 0 ? 'down' : 'up'}
          icon={Wallet}
          accent="#D97706"
          soft="var(--color-student-soft)"
        />
        <StatCard
          label="Present Days"
          value={attendance ? String(attendance.presentDays) : '—'}
          delta={attendance ? `of ${attendance.totalDays} total` : ''}
          trend="up"
          icon={ClipboardCheck}
          accent="#4F46E5"
          soft="var(--color-admin-soft)"
        />
        <StatCard
          label="Open Complaints"
          value={String(openComplaints.length)}
          delta={openComplaints.length === 0 ? 'All resolved' : `${openComplaints.length} pending`}
          trend={openComplaints.length === 0 ? 'up' : 'down'}
          icon={MessageSquareWarning}
          accent="#059669"
          soft="var(--color-teacher-soft)"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-2">
          <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Fee Overview</h3>
          {fees.length === 0 ? (
            <EmptyState title="No invoices yet" body="Fee invoices will appear here once the school creates them." />
          ) : (
            <TrendBarChart
              labels={['Paid', 'Pending', 'Overdue']}
              datasets={[{
                label: 'Amount (₹)',
                data: [
                  fees.filter((f) => f.status === 'PAID').reduce((s, f) => s + f.amount, 0),
                  fees.filter((f) => f.status === 'PENDING' && !f.overdue).reduce((s, f) => s + f.amount, 0),
                  fees.filter((f) => f.status === 'PENDING' && f.overdue).reduce((s, f) => s + f.amount, 0),
                ],
                color: accent.accent,
              }]}
            />
          )}
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
          <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Fee Summary</h3>
          {fees.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-muted)]">No fee records.</p>
          ) : (
            <ul className="space-y-3">
              {fees.slice(0, 5).map((f) => (
                <li key={f.id} className="flex items-center justify-between border-b border-[var(--color-border)] pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-ink)]">{f.term} — {f.feeType}</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">₹{f.amount.toLocaleString('en-IN')}</p>
                  </div>
                  <Badge tone={f.status === 'PAID' ? 'success' : f.overdue ? 'danger' : 'warning'}>
                    {f.status === 'PAID' ? 'Paid' : f.overdue ? 'Overdue' : 'Pending'}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
