import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { UserCheck, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Badge, EmptyState } from '@/components/ui/Primitives'
import * as studentService from '@/services/studentService'
import * as attendanceService from '@/services/attendanceService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

const STATUS_TONE = { PRESENT: 'success', ABSENT: 'danger', LATE: 'warning', UNMARKED: 'neutral' } as const

export function ParentAttendancePage() {
  const accent = ROLE_ACCENT.PARENT
  const [childId, setChildId] = useState<string>('')

  const { data: children } = useQuery({ queryKey: ['my-children'], queryFn: studentService.getMyChildren })
  const activeChildId = childId || children?.[0]?.id || ''

  const { data: summary, isLoading } = useQuery({
    queryKey: ['child-attendance', activeChildId],
    queryFn: () => attendanceService.getStudentAttendance(activeChildId),
    enabled: !!activeChildId,
  })

  if (children && children.length === 0) {
    return <EmptyState title="No linked children found" body="Contact the school office to link your account to your child's record." />
  }

  return (
    <div className="space-y-6">
      {children && children.length > 1 && (
        <select
          value={activeChildId}
          onChange={(e) => setChildId(e.target.value)}
          className="rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none"
        >
          {children.map((c) => (
            <option key={c.id} value={c.id}>{c.name} — Grade {c.grade} - {c.section}</option>
          ))}
        </select>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Attendance %" value={summary ? `${summary.attendancePct}%` : '—'} icon={UserCheck} accent={accent.accent} soft={accent.soft} />
        <StatCard label="Present Days" value={summary ? String(summary.presentDays) : '—'} icon={CheckCircle2} accent="#059669" soft="var(--color-teacher-soft)" />
        <StatCard label="Absent Days" value={summary ? String(summary.absentDays) : '—'} icon={XCircle} accent="#4F46E5" soft="var(--color-admin-soft)" />
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
        <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Recent Attendance</h3>
        {isLoading ? (
          <div className="flex justify-center py-10">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-parent)] border-t-transparent" />
          </div>
        ) : !summary || summary.records.length === 0 ? (
          <EmptyState title="No attendance marked yet" body="Once the teacher marks attendance, it'll show up here." />
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {summary.records.slice(0, 20).map((r) => (
              <li key={r.date} className="flex items-center justify-between py-2.5">
                <span className="flex items-center gap-2 text-sm text-[var(--color-ink)]">
                  <Clock size={14} className="text-[var(--color-ink-faint)]" /> {r.date}
                </span>
                <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
