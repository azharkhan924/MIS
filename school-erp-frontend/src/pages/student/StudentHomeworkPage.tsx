import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Calendar, BookOpen } from 'lucide-react'
import { Badge, EmptyState } from '@/components/ui/Primitives'
import * as studentService from '@/services/studentService'
import * as homeworkService from '@/services/homeworkService'

export function StudentHomeworkPage({ isParent = false }: { isParent?: boolean }) {
  const [studentId, setStudentId] = useState('')

  const { data: profile } = useQuery({
    queryKey: ['student-profile-homework'],
    queryFn: studentService.getMyProfile,
    enabled: !isParent,
  })

  const { data: children } = useQuery({
    queryKey: ['parent-children-homework'],
    queryFn: studentService.getMyChildren,
    enabled: isParent,
  })

  // Active student
  const activeStudent = isParent ? children?.[0] : profile
  const activeGrade = activeStudent?.grade || ''

  const { data: homeworkList, isLoading } = useQuery({
    queryKey: ['homework-by-grade', activeGrade],
    queryFn: () => homeworkService.listHomeworkByGrade(activeGrade),
    enabled: !!activeGrade,
  })

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">
          {isParent ? "Child's Homework Assignments" : "My Homework Assignments"}
        </h2>
        <p className="text-sm text-[var(--color-ink-muted)]">
          Review school assignments, subject briefs, and submission deadlines.
        </p>
      </div>

      {isParent && children && children.length > 1 && (
        <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
          <label className="text-sm font-medium text-[var(--color-ink-muted)]">Select Child:</label>
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none"
          >
            {children.map((c) => (
              <option key={c.id} value={c.id}>{c.name} (Grade {c.grade})</option>
            ))}
          </select>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
          </div>
        ) : !homeworkList || homeworkList.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No homework assigned" body="Enjoy! There are no pending homework assignments for your grade." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Subject</th>
                <th className="px-4 py-3 font-medium">Assignment Details</th>
                <th className="px-4 py-3 font-medium">Due Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {homeworkList.map((hw) => (
                <tr key={hw.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">
                    <div className="flex items-center gap-1.5">
                      <BookOpen size={14} className="text-slate-400" />
                      {hw.subject}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)] whitespace-pre-line">{hw.title}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1 font-mono text-xs"><Calendar size={12} /> {hw.dueDate}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={hw.status === 'Graded' ? 'success' : hw.status === 'Submitted' ? 'info' : 'warning'}>
                      {hw.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
