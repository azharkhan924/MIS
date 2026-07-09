import { useEffect, useState } from 'react'
import { UserCheck, ClipboardCheck, BookOpen, Award } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Badge, EmptyState } from '@/components/ui/Primitives'
import { TrendLineChart } from '@/components/charts/TrendCharts'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import { useAuth } from '@/hooks/useAuth'
import * as studentService from '@/services/studentService'
import * as attendanceService from '@/services/attendanceService'
import * as examService from '@/services/examService'
import * as complaintService from '@/services/complaintService'
import type { Student, StudentAttendanceSummary, Exam, ComplaintItem } from '@/types'

export function StudentDashboard() {
  const { user } = useAuth()
  const accent = ROLE_ACCENT.STUDENT

  const [me, setMe] = useState<Student | null>(null)
  const [attendance, setAttendance] = useState<StudentAttendanceSummary | null>(null)
  const [exams, setExams] = useState<Exam[]>([])
  const [complaints, setComplaints] = useState<ComplaintItem[]>([])

  useEffect(() => {
    studentService.getMyProfile().then(setMe).catch(() => {})
    examService.listExams().then(setExams).catch(() => {})
    complaintService.listMyComplaints().then(setComplaints).catch(() => {})
  }, [])

  useEffect(() => {
    if (me) {
      attendanceService.getStudentAttendance(me.id).then(setAttendance).catch(() => {})
    }
  }, [me])

  const publishedExams = exams.filter((e) => e.published)
  const openComplaints = complaints.filter((c) => c.status === 'OPEN' || c.status === 'ASSIGNED')

  // Build attendance trend from last N records
  const recentRecords = attendance?.records?.slice(0, 10).reverse() || []
  const trendLabels = recentRecords.map((r) => {
    const d = new Date(r.date)
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  })
  const trendData = recentRecords.map((r) => (r.status === 'PRESENT' || r.status === 'LATE' ? 100 : 0))

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
        <p className="text-sm text-[var(--color-ink-muted)]">Hey,</p>
        <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--color-ink)]">{user?.name}</h2>
        {me && <p className="mt-1 text-sm text-[var(--color-ink-muted)]">Grade {me.grade} - {me.section} | {me.admissionNo}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Attendance"
          value={attendance ? `${attendance.attendancePct}%` : '—'}
          delta={attendance && attendance.attendancePct >= 75 ? 'Above 75% threshold' : 'Below threshold'}
          trend={attendance && attendance.attendancePct >= 75 ? 'up' : 'down'}
          icon={UserCheck}
          accent={accent.accent}
          soft={accent.soft}
        />
        <StatCard
          label="Published Exams"
          value={String(publishedExams.length)}
          delta={publishedExams.length > 0 ? 'Results available' : 'None yet'}
          trend="up"
          icon={ClipboardCheck}
          accent="#4F46E5"
          soft="var(--color-admin-soft)"
        />
        <StatCard
          label="My Complaints"
          value={String(complaints.length)}
          delta={openComplaints.length > 0 ? `${openComplaints.length} open` : 'All resolved'}
          trend="flat"
          icon={BookOpen}
          accent="#059669"
          soft="var(--color-teacher-soft)"
        />
        <StatCard
          label="Present Days"
          value={attendance ? String(attendance.presentDays) : '—'}
          delta={attendance ? `of ${attendance.totalDays} total` : ''}
          trend="up"
          icon={Award}
          accent="#E11D48"
          soft="var(--color-parent-soft)"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-2">
          <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">My Attendance Trend</h3>
          {trendLabels.length > 0 ? (
            <TrendLineChart
              labels={trendLabels}
              datasets={[{ label: 'Present (100 = Yes)', data: trendData, color: accent.accent }]}
            />
          ) : (
            <EmptyState title="No data yet" body="Attendance records will appear here once your teacher marks attendance." />
          )}
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
          <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">My Complaints</h3>
          {complaints.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-muted)]">No complaints filed yet.</p>
          ) : (
            <ul className="space-y-3">
              {complaints.slice(0, 5).map((c) => (
                <li key={c.id} className="border-b border-[var(--color-border)] pb-3 last:border-0 last:pb-0">
                  <Badge tone={c.status === 'OPEN' ? 'danger' : c.status === 'RESOLVED' ? 'success' : 'warning'}>{c.status}</Badge>
                  <p className="mt-1.5 text-sm font-medium text-[var(--color-ink)]">{c.subject}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
        <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Published Exams</h3>
        {publishedExams.length === 0 ? (
          <EmptyState title="No exam results yet" body="Published exam results will show up here." />
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {publishedExams.map((e) => (
              <li key={e.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-[var(--color-ink)]">{e.name}</p>
                  <p className="text-xs text-[var(--color-ink-muted)]">{e.term} · Grade {e.grade} · {e.examDate}</p>
                </div>
                <Badge tone="success">Published</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
