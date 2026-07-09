import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Save, ClipboardCheck } from 'lucide-react'
import { Button, EmptyState, Badge } from '@/components/ui/Primitives'
import * as sectionService from '@/services/sectionService'
import * as subjectService from '@/services/subjectService'
import * as examService from '@/services/examService'
import * as markService from '@/services/markService'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import type { SectionInfo } from '@/types'

export function TeacherMarksPage() {
  const accent = ROLE_ACCENT.TEACHER.accent
  const queryClient = useQueryClient()

  const [sectionId, setSectionId] = useState('')
  const [examId, setExamId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [draft, setDraft] = useState<Record<string, { marks: string; max: string }>>({})

  const { data: sections } = useQuery({ queryKey: ['sections'], queryFn: sectionService.listSections })
  const { data: exams } = useQuery({ queryKey: ['exams'], queryFn: () => examService.listExams() })
  const { data: subjects } = useQuery({ queryKey: ['subjects'], queryFn: subjectService.listSubjects })

  useEffect(() => {
    if (!sectionId && sections?.length) setSectionId(sections[0].id)
  }, [sections, sectionId])
  useEffect(() => {
    if (!examId && exams?.length) setExamId(exams[0].id)
  }, [exams, examId])
  useEffect(() => {
    if (!subjectId && subjects?.length) setSubjectId(subjects[0].id)
  }, [subjects, subjectId])

  const { data: roster, isLoading } = useQuery({
    queryKey: ['roster', examId, subjectId, sectionId],
    queryFn: () => markService.getRoster(examId, subjectId, sectionId),
    enabled: !!examId && !!subjectId && !!sectionId,
  })

  useEffect(() => {
    if (roster) {
      const initial: Record<string, { marks: string; max: string }> = {}
      roster.entries.forEach((e) => {
        initial[e.studentId] = {
          marks: e.marksObtained != null ? String(e.marksObtained) : '',
          max: e.maxMarks != null ? String(e.maxMarks) : '100',
        }
      })
      setDraft(initial)
    }
  }, [roster])

  const submitMutation = useMutation({
    mutationFn: () =>
      markService.enterMarks(
        examId,
        subjectId,
        Object.entries(draft)
          .filter(([, v]) => v.marks !== '')
          .map(([studentId, v]) => ({ studentId, marksObtained: Number(v.marks), maxMarks: Number(v.max) || 100 }))
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roster', examId, subjectId, sectionId] })
    },
  })

  const groupedSections = (sections ?? []).reduce<Record<string, SectionInfo[]>>((acc, s) => {
    acc[s.grade] = acc[s.grade] ?? []
    acc[s.grade].push(s)
    return acc
  }, {})

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Marks Entry</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Pick an exam, subject, and class — enter marks, then submit.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
        <select value={examId} onChange={(e) => setExamId(e.target.value)} className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none">
          {(exams ?? []).map((e) => (
            <option key={e.id} value={e.id}>{e.name} ({e.term}) — Grade {e.grade}{e.published ? ' · Published' : ''}</option>
          ))}
        </select>
        <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none">
          {(subjects ?? []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none">
          {Object.entries(groupedSections).map(([grade, secs]) => (
            <optgroup key={grade} label={`Grade ${grade}`}>
              {secs.map((s) => <option key={s.id} value={s.id}>Grade {s.grade} - {s.section}</option>)}
            </optgroup>
          ))}
        </select>
        <div className="ml-auto">
          <Button accent={accent} onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending || !roster}>
            <Save size={15} /> {submitMutation.isPending ? 'Saving…' : 'Save Marks'}
          </Button>
        </div>
      </div>

      {submitMutation.isSuccess && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
          <ClipboardCheck size={16} /> Marks saved for {roster?.subjectName}.
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-teacher)] border-t-transparent" />
          </div>
        ) : !roster || roster.entries.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No students found" body="Pick a different grade/section above." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Admission No.</th>
                <th className="px-4 py-3 font-medium text-right">Marks Obtained</th>
                <th className="px-4 py-3 font-medium text-right">Out of</th>
              </tr>
            </thead>
            <tbody>
              {roster.entries.map((entry) => (
                <tr key={entry.studentId} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-[var(--color-ink)]">{entry.studentName}</td>
                  <td className="px-4 py-3 font-[var(--font-mono)] text-xs text-[var(--color-ink-muted)]">{entry.admissionNo}</td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={draft[entry.studentId]?.marks ?? ''}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, [entry.studentId]: { ...d[entry.studentId], marks: e.target.value, max: d[entry.studentId]?.max ?? '100' } }))
                      }
                      className="w-20 rounded-lg border border-[var(--color-border)] px-2 py-1.5 text-right text-sm outline-none focus:border-[var(--color-teacher)]"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      min={1}
                      value={draft[entry.studentId]?.max ?? '100'}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, [entry.studentId]: { ...d[entry.studentId], max: e.target.value, marks: d[entry.studentId]?.marks ?? '' } }))
                      }
                      className="w-20 rounded-lg border border-[var(--color-border)] px-2 py-1.5 text-right text-sm outline-none focus:border-[var(--color-teacher)]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {roster && <Badge tone="info">{roster.entries.length} students</Badge>}
    </div>
  )
}
