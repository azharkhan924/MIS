import { useEffect, useState } from 'react'
import { Users, GraduationCap, Wallet, MessageSquareWarning, ArrowUpRight } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Badge } from '@/components/ui/Primitives'
import { TrendBarChart, DonutChart } from '@/components/charts/TrendCharts'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import { studentStats } from '@/services/studentService'
import * as complaintService from '@/services/complaintService'
import * as feeService from '@/services/feeService'
import type { ComplaintItem, FeeInvoice } from '@/types'

export function AdminDashboard() {
  const accent = ROLE_ACCENT.ADMIN
  const [stats, setStats] = useState({ total: 0, active: 0, avgAttendance: 0, lowAttendance: 0 })
  const [complaints, setComplaints] = useState<ComplaintItem[]>([])
  const [fees, setFees] = useState<FeeInvoice[]>([])

  useEffect(() => {
    studentStats().then(setStats).catch(() => {})
    complaintService.listAllComplaints().then(setComplaints).catch(() => {})
    feeService.listAllFees().then(setFees).catch(() => {})
  }, [])

  const openComplaints = complaints.filter((c) => c.status === 'OPEN' || c.status === 'ASSIGNED')
  const recentComplaints = complaints.slice(0, 3)

  const totalFeeCollected = fees.filter((f) => f.status === 'PAID').reduce((sum, f) => sum + f.amount, 0)
  const feeCollectedLabel = totalFeeCollected >= 100000
    ? `₹${(totalFeeCollected / 100000).toFixed(1)}L`
    : `₹${totalFeeCollected.toLocaleString('en-IN')}`
  const totalFeeTarget = fees.reduce((sum, f) => sum + f.amount, 0)
  const feeCollectedPct = totalFeeTarget > 0 ? Math.round((totalFeeCollected / totalFeeTarget) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Students" value={String(stats.total || '—')} delta={`${stats.active} active`} trend="up" icon={GraduationCap} accent={accent.accent} soft={accent.soft} />
        <StatCard label="Avg Attendance" value={stats.avgAttendance ? `${stats.avgAttendance}%` : '—'} delta={`${stats.lowAttendance} below 75%`} trend={stats.avgAttendance >= 80 ? 'up' : 'down'} icon={Users} accent="#059669" soft="var(--color-teacher-soft)" />
        <StatCard label="Fee Collected" value={feeCollectedLabel} delta={`${feeCollectedPct}% of target`} trend="up" icon={Wallet} accent="#D97706" soft="var(--color-student-soft)" />
        <StatCard label="Open Complaints" value={String(openComplaints.length)} delta={openComplaints.length > 0 ? `${openComplaints.length} need attention` : 'All resolved'} trend={openComplaints.length > 3 ? 'down' : 'up'} icon={MessageSquareWarning} accent="#E11D48" soft="var(--color-parent-soft)" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Student Overview</h3>
              <p className="text-xs text-[var(--color-ink-muted)]">Active vs Low attendance vs Inactive</p>
            </div>
            <Badge tone="success">Avg {stats.avgAttendance || 0}%</Badge>
          </div>
          <TrendBarChart
            labels={['Active', 'Low Attendance', 'Inactive']}
            datasets={[{
              label: 'Students',
              data: [stats.active, stats.lowAttendance, Math.max(0, stats.total - stats.active)],
              color: '#4F46E5',
            }]}
          />
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
          <h3 className="font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Students by Status</h3>
          <p className="mb-2 text-xs text-[var(--color-ink-muted)]">Current enrollment</p>
          <DonutChart
            labels={['Active', 'Low Attendance', 'Inactive']}
            data={[stats.active || 0, stats.lowAttendance || 0, Math.max(0, (stats.total - stats.active) || 0)]}
            colors={['#4F46E5', '#D97706', '#E5E7F0']}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Fee Collection</h3>
            <span className="flex items-center gap-1 text-xs font-medium text-[var(--color-success)]">
              <ArrowUpRight size={13} /> {feeCollectedPct}% collected
            </span>
          </div>
          <TrendBarChart
            labels={['Paid', 'Pending', 'Overdue']}
            datasets={[{
              label: 'Amount (₹)',
              data: [
                fees.filter((f) => f.status === 'PAID').reduce((s, f) => s + f.amount, 0),
                fees.filter((f) => f.status === 'PENDING' && !f.overdue).reduce((s, f) => s + f.amount, 0),
                fees.filter((f) => f.status === 'PENDING' && f.overdue).reduce((s, f) => s + f.amount, 0),
              ],
              color: '#4F46E5',
            }]}
          />
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
          <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Recent Complaints</h3>
          {recentComplaints.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-muted)]">No complaints yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentComplaints.map((c) => (
                <li key={c.id} className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-ink)]">{c.subject}</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">{c.category}</p>
                  </div>
                  <Badge tone={c.status === 'OPEN' ? 'danger' : c.status === 'ASSIGNED' ? 'warning' : 'success'}>
                    {c.status}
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
