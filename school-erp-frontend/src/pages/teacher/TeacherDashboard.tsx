import { useEffect, useState } from 'react'
import { Users, CalendarCheck, ClipboardCheck, BookOpen, ArrowRight } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Badge } from '@/components/ui/Primitives'
import { TrendBarChart } from '@/components/charts/TrendCharts'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import { useAuth } from '@/hooks/useAuth'
import { Link } from 'react-router-dom'
import * as sectionService from '@/services/sectionService'
import * as studentService from '@/services/studentService'
import * as examService from '@/services/examService'
import * as complaintService from '@/services/complaintService'
import type { SectionInfo, Exam, ComplaintItem } from '@/types'

export function TeacherDashboard() {
  const { user } = useAuth()
  const accent = ROLE_ACCENT.TEACHER

  const [sections, setSections] = useState<SectionInfo[]>([])
  const [studentCount, setStudentCount] = useState(0)
  const [exams, setExams] = useState<Exam[]>([])
  const [openComplaints, setOpenComplaints] = useState(0)

  useEffect(() => {
    sectionService.listSections().then(setSections).catch(() => {})
    examService.listExams().then(setExams).catch(() => {})
    complaintService.listAllComplaints().then((list: ComplaintItem[]) => {
      setOpenComplaints(list.filter((c) => c.status === 'OPEN' || c.status === 'ASSIGNED').length)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    // Count students across all sections
    studentService.listStudents({ pageSize: 100 }).then((res) => {
      setStudentCount(res.total)
    }).catch(() => {})
  }, [])

  const unpublishedExams = exams.filter((e) => !e.published)

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
        <p className="text-sm text-[var(--color-ink-muted)]">Welcome back,</p>
        <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--color-ink)]">{user?.name}</h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Students" value={String(studentCount || '—')} delta={`${sections.length} sections`} trend="flat" icon={Users} accent={accent.accent} soft={accent.soft} />
        <StatCard label="Sections" value={String(sections.length)} icon={CalendarCheck} accent="#4F46E5" soft="var(--color-admin-soft)" />
        <StatCard label="Marks to Enter" value={`${unpublishedExams.length} exams`} delta={unpublishedExams.length > 0 ? 'Unpublished' : 'All published'} trend={unpublishedExams.length > 0 ? 'down' : 'up'} icon={ClipboardCheck} accent="#D97706" soft="var(--color-student-soft)" />
        <StatCard label="Open Complaints" value={String(openComplaints)} delta={openComplaints > 0 ? 'Need review' : 'All clear'} trend={openComplaints > 0 ? 'down' : 'up'} icon={BookOpen} accent="#E11D48" soft="var(--color-parent-soft)" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              to="/teacher/attendance"
              className="flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold text-white"
              style={{ backgroundColor: accent.accent }}
            >
              Mark Today's Attendance <ArrowRight size={14} />
            </Link>
            <Link
              to="/teacher/marks"
              className="flex items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] py-3 text-sm font-semibold text-[var(--color-ink)] hover:bg-slate-50"
            >
              Enter Marks <ArrowRight size={14} />
            </Link>
            <Link
              to="/teacher/complaints"
              className="flex items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] py-3 text-sm font-semibold text-[var(--color-ink)] hover:bg-slate-50"
            >
              View Complaints <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
          <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Examinations</h3>
          {exams.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-muted)]">No exams created yet.</p>
          ) : (
            <ul className="space-y-3">
              {exams.slice(0, 5).map((exam) => (
                <li key={exam.id} className="flex items-center justify-between border-b border-[var(--color-border)] pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-ink)]">{exam.name}</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">{exam.term} · Grade {exam.grade}</p>
                  </div>
                  <Badge tone={exam.published ? 'success' : 'neutral'}>{exam.published ? 'Published' : 'Draft'}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
        <h3 className="mb-4 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Sections Overview</h3>
        {sections.length === 0 ? (
          <p className="text-sm text-[var(--color-ink-muted)]">No sections found.</p>
        ) : (
          <TrendBarChart
            labels={sections.map((s) => `${s.grade}-${s.section}`)}
            datasets={[{ label: 'Sections', data: sections.map(() => 1), color: accent.accent }]}
          />
        )}
      </div>
    </div>
  )
}
