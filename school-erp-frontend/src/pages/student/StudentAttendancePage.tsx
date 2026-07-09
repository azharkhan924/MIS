import { useQuery } from '@tanstack/react-query'
import { UserCheck, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Badge, EmptyState } from '@/components/ui/Primitives'
import * as studentService from '@/services/studentService'
import * as attendanceService from '@/services/attendanceService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

const STATUS_TONE = { PRESENT: 'success', ABSENT: 'danger', LATE: 'warning', UNMARKED: 'neutral' } as const

export function StudentAttendancePage() {
  const accent = ROLE_ACCENT.STUDENT

  const { data: me } = useQuery({ queryKey: ['me'], queryFn: studentService.getMyProfile })
  const { data: summary, isLoading } = useQuery({
    queryKey: ['my-attendance', me?.id],
    queryFn: () => attendanceService.getStudentAttendance(me!.id),
    enabled: !!me,
  })

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Attendance %" value={summary ? `${summary.attendancePct}%` : '—'} icon={UserCheck} accent={accent.accent} soft={accent.soft} />
        <StatCard label="Present Days" value={summary ? String(summary.presentDays) : '—'} icon={CheckCircle2} accent="#059669" soft="var(--color-teacher-soft)" />
        <StatCard label="Absent Days" value={summary ? String(summary.absentDays) : '—'} icon={XCircle} accent="#E11D48" soft="var(--color-parent-soft)" />
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
        <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Recent Attendance</h3>
        {isLoading ? (
          <div className="flex justify-center py-10">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-student)] border-t-transparent" />
          </div>
        ) : !summary || summary.records.length === 0 ? (
          <EmptyState title="No attendance marked yet" body="Once your teacher marks attendance, it'll show up here." />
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
