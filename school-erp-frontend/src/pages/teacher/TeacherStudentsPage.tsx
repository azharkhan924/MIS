import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { GraduationCap, Phone, Layers } from 'lucide-react'
import { Badge, EmptyState } from '@/components/ui/Primitives'
import * as teacherService from '@/services/teacherService'

export function TeacherStudentsPage() {
  const [selectedSectionId, setSelectedSectionId] = useState('')

  const { data: sections, isLoading: sectionsLoading } = useQuery({
    queryKey: ['my-sections'],
    queryFn: teacherService.getMySections,
  })

  const activeSectionId = selectedSectionId || sections?.[0]?.id || ''

  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ['class-students', activeSectionId],
    queryFn: () => teacherService.getMyClassStudents(activeSectionId),
    enabled: !!activeSectionId,
  })

  useEffect(() => {
    if (sections && sections.length > 0 && !selectedSectionId) {
      setSelectedSectionId(sections[0].id)
    }
  }, [sections, selectedSectionId])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">My Classroom Students</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Roster of students registered in your class sections.</p>
        </div>

        {sections && sections.length > 1 && (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-3 py-1.5 shadow-sm">
            <span className="text-xs font-medium text-[var(--color-ink-muted)] flex items-center gap-1">
              <Layers size={13} /> Active Section:
            </span>
            <select
              value={activeSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[var(--color-ink)] outline-none"
            >
              {sections.map((s) => (
                <option key={s.id} value={s.id}>Grade {s.grade} - {s.section}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {sectionsLoading || studentsLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-teacher)] border-t-transparent" />
          </div>
        ) : !sections || sections.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No classes assigned" body="You are not assigned as the class teacher for any grade sections yet." />
          </div>
        ) : !students || students.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No students found" body="There are no students enrolled in this section." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Student Name</th>
                <th className="px-4 py-3 font-medium">Admission No.</th>
                <th className="px-4 py-3 font-medium">Gender</th>
                <th className="px-4 py-3 font-medium">Guardian Info</th>
                <th className="px-4 py-3 font-medium">Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <GraduationCap size={16} className="text-slate-400" />
                      <div>
                        <div className="font-semibold text-[var(--color-ink)]">{student.name}</div>
                        <div className="text-xs text-[var(--color-ink-muted)]">{student.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-ink-muted)]">{student.admissionNo}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{student.gender}</td>
                  <td className="px-4 py-3 space-y-0.5 text-xs text-[var(--color-ink-muted)]">
                    <div className="font-semibold text-[var(--color-ink)]">{student.guardianName}</div>
                    <div className="flex items-center gap-1"><Phone size={11} /> {student.guardianPhone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={student.attendancePct >= 85 ? 'success' : student.attendancePct >= 75 ? 'warning' : 'danger'}>
                      {student.attendancePct}%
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
