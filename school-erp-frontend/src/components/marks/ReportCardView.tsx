import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Award, Trophy } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Badge, EmptyState } from '@/components/ui/Primitives'
import * as examService from '@/services/examService'
import * as markService from '@/services/markService'

const GRADE_TONE: Record<string, 'success' | 'info' | 'warning' | 'danger'> = {
  'A+': 'success', A: 'success', 'B+': 'info', B: 'info', C: 'warning', D: 'warning', F: 'danger',
}

export function ReportCardView({ studentId, accent }: { studentId: string; accent: string }) {
  const [examId, setExamId] = useState('')

  const { data: exams } = useQuery({ queryKey: ['exams'], queryFn: () => examService.listExams() })
  const publishedExams = (exams ?? []).filter((e) => e.published)

  useEffect(() => {
    if (!examId && publishedExams.length > 0) setExamId(publishedExams[0].id)
  }, [publishedExams, examId])

  const { data: reportCard, isLoading } = useQuery({
    queryKey: ['report-card', studentId, examId],
    queryFn: () => markService.getReportCard(studentId, examId),
    enabled: !!studentId && !!examId,
  })

  if (exams && publishedExams.length === 0) {
    return <EmptyState title="No published results yet" body="Report cards will appear here once the school publishes exam results." />
  }

  return (
    <div className="space-y-6">
      <select
        value={examId}
        onChange={(e) => setExamId(e.target.value)}
        className="rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none"
      >
        {publishedExams.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.term})</option>)}
      </select>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" style={{ color: accent }} />
        </div>
      ) : reportCard ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Overall Percentage" value={`${reportCard.overallPercentage}%`} icon={Award} accent={accent} soft="var(--color-student-soft)" />
            <StatCard label="Overall Grade" value={reportCard.overallGrade} icon={Award} accent="#4F46E5" soft="var(--color-admin-soft)" />
            <StatCard
              label="Class Rank"
              value={reportCard.rankInSection ? `#${reportCard.rankInSection} of ${reportCard.sectionSize}` : '—'}
              icon={Trophy}
              accent="#059669"
              soft="var(--color-teacher-soft)"
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium text-right">Marks</th>
                  <th className="px-4 py-3 font-medium text-right">%</th>
                  <th className="px-4 py-3 font-medium text-right">Grade</th>
                </tr>
              </thead>
              <tbody>
                {reportCard.subjects.map((s) => (
                  <tr key={s.subjectId} className="border-b border-[var(--color-border)] last:border-0">
                    <td className="px-4 py-3 font-medium text-[var(--color-ink)]">{s.subjectName}</td>
                    <td className="px-4 py-3 text-right text-[var(--color-ink-muted)]">{s.marksObtained} / {s.maxMarks}</td>
                    <td className="px-4 py-3 text-right text-[var(--color-ink-muted)]">{s.percentage}%</td>
                    <td className="px-4 py-3 text-right">
                      <Badge tone={GRADE_TONE[s.grade] ?? 'neutral'}>{s.grade}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  )
}
