import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Award, BarChart3, Medal } from 'lucide-react'
import { Badge, EmptyState } from '@/components/ui/Primitives'
import * as studentService from '@/services/studentService'
import * as examService from '@/services/examService'
import * as markService from '@/services/markService'
import type { Exam, ReportCard } from '@/types'

export function StudentMarksPage({ isParent = false }: { isParent?: boolean }) {
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [examId, setExamId] = useState('')

  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentService.getMyProfile,
    enabled: !isParent,
  })

  const { data: children } = useQuery({
    queryKey: ['parent-children'],
    queryFn: studentService.getMyChildren,
    enabled: isParent,
  })

  // Determine active student ID
  const activeStudentId = isParent ? (selectedStudentId || children?.[0]?.id || '') : (profile?.id || '')

  const { data: exams } = useQuery<Exam[], Error>({
    queryKey: ['published-exams'],
    queryFn: () => examService.listExams(),
  })

  const publishedExams = exams?.filter((e) => e.published) || []

  const activeExamId = examId || publishedExams?.[0]?.id || ''

  const { data: reportCard, isLoading, error } = useQuery<ReportCard, Error>({
    queryKey: ['report-card', activeStudentId, activeExamId],
    queryFn: () => markService.getReportCard(activeStudentId, activeExamId),
    enabled: !!activeStudentId && !!activeExamId,
  })

  useEffect(() => {
    if (publishedExams.length > 0 && !examId) {
      setExamId(publishedExams[0].id)
    }
  }, [publishedExams, examId])

  useEffect(() => {
    if (isParent && children && children.length > 0 && !selectedStudentId) {
      setSelectedStudentId(children[0].id)
    }
  }, [isParent, children, selectedStudentId])

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">
          {isParent ? "Child's Examination Marks" : "My Examination Marks"}
        </h2>
        <p className="text-sm text-[var(--color-ink-muted)]">
          View term report cards, grading breakdowns, and overall rank.
        </p>
      </div>

      {publishedExams.length === 0 ? (
        <EmptyState title="No exam results published" body="Report cards will appear here once term marks are published by the admin." />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-[var(--color-ink-muted)]">Select Examination:</label>
              <select
                value={activeExamId}
                onChange={(e) => setExamId(e.target.value)}
                className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none"
              >
                {publishedExams.map((e) => (
                  <option key={e.id} value={e.id}>{e.name} ({e.term})</option>
                ))}
              </select>
            </div>

            {isParent && children && children.length > 1 && (
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-[var(--color-ink-muted)]">Select Student:</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none"
                >
                  {children.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
            </div>
          ) : error || !reportCard ? (
            <EmptyState title="Marks not recorded yet" body="Your detailed scores for this exam are being finalized by your teacher." />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                      <th className="px-4 py-3 font-medium">Subject</th>
                      <th className="px-4 py-3 font-medium text-center">Marks Obtained</th>
                      <th className="px-4 py-3 font-medium text-center">Max Marks</th>
                      <th className="px-4 py-3 font-medium text-center">Percentage</th>
                      <th className="px-4 py-3 font-medium text-right">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportCard.subjects.map((m) => (
                      <tr key={m.subjectId} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">{m.subjectName}</td>
                        <td className="px-4 py-3 text-center font-semibold">{m.marksObtained}</td>
                        <td className="px-4 py-3 text-center text-[var(--color-ink-muted)]">{m.maxMarks}</td>
                        <td className="px-4 py-3 text-center text-[var(--color-ink-muted)]">{m.percentage}%</td>
                        <td className="px-4 py-3 text-right">
                          <Badge tone={m.grade === 'A' || m.grade === 'A+' ? 'success' : m.grade === 'F' ? 'danger' : 'info'}>
                            {m.grade}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)] space-y-4">
                  <h3 className="font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)] flex items-center gap-1.5 border-b border-[var(--color-border)] pb-2">
                    <BarChart3 size={16} className="text-slate-400" />
                    Overall Performance
                  </h3>

                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <div className="text-xs text-[var(--color-ink-muted)] font-medium">Total Score</div>
                      <div className="text-lg font-bold text-[var(--color-ink)] mt-1">{reportCard.totalObtained} / {reportCard.totalMax}</div>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <div className="text-xs text-[var(--color-ink-muted)] font-medium">Overall %</div>
                      <div className="text-lg font-bold text-[var(--color-ink)] mt-1">{reportCard.overallPercentage}%</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)] font-medium">
                      <Award size={14} className="text-amber-500" /> Overall Grade
                    </div>
                    <Badge tone="success">{reportCard.overallGrade}</Badge>
                  </div>

                  {reportCard.rankInSection != null && (
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)] font-medium">
                        <Medal size={14} className="text-indigo-500" /> Section Rank
                      </div>
                      <div className="font-bold text-sm text-[var(--color-ink)]">
                        Rank {reportCard.rankInSection} of {reportCard.sectionSize || '—'}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
