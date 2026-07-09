import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarCheck, Check, X, Clock, Save } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import * as sectionService from '@/services/sectionService'
import * as attendanceService from '@/services/attendanceService'
import type { AttendanceMarkStatus, SectionInfo } from '@/types'

const STATUS_OPTIONS: { value: Exclude<AttendanceMarkStatus, 'UNMARKED'>; label: string; icon: typeof Check }[] = [
  { value: 'PRESENT', label: 'Present', icon: Check },
  { value: 'ABSENT', label: 'Absent', icon: X },
  { value: 'LATE', label: 'Late', icon: Clock },
]

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function SectionAttendanceEditor({ accent }: { accent: string }) {
  const queryClient = useQueryClient()
  const [sectionId, setSectionId] = useState('')
  const [date, setDate] = useState(todayIso())
  const [draft, setDraft] = useState<Record<string, Exclude<AttendanceMarkStatus, 'UNMARKED'>>>({})

  const { data: sections } = useQuery({ queryKey: ['sections'], queryFn: sectionService.listSections })

  useEffect(() => {
    if (!sectionId && sections && sections.length > 0) {
      setSectionId(sections[0].id)
    }
  }, [sections, sectionId])

  const { data: roster, isLoading } = useQuery({
    queryKey: ['section-attendance', sectionId, date],
    queryFn: () => attendanceService.getSectionAttendance(sectionId, date),
    enabled: !!sectionId,
  })

  useEffect(() => {
    if (roster) {
      const initial: Record<string, Exclude<AttendanceMarkStatus, 'UNMARKED'>> = {}
      roster.records.forEach((r) => {
        initial[r.studentId] = r.status === 'UNMARKED' ? 'PRESENT' : r.status
      })
      setDraft(initial)
    }
  }, [roster])

  const submitMutation = useMutation({
    mutationFn: () =>
      attendanceService.markAttendance(
        sectionId,
        date,
        Object.entries(draft).map(([studentId, status]) => ({ studentId, status }))
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['section-attendance', sectionId, date] })
      queryClient.invalidateQueries({ queryKey: ['students'] })
    },
  })

  const groupedSections = (sections ?? []).reduce<Record<string, SectionInfo[]>>((acc, s) => {
    acc[s.grade] = acc[s.grade] ?? []
    acc[s.grade].push(s)
    return acc
  }, {})

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
        <select
          value={sectionId}
          onChange={(e) => setSectionId(e.target.value)}
          className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none"
        >
          {Object.entries(groupedSections).map(([grade, secs]) => (
            <optgroup key={grade} label={`Grade ${grade}`}>
              {secs.map((s) => (
                <option key={s.id} value={s.id}>Grade {s.grade} - {s.section}</option>
              ))}
            </optgroup>
          ))}
        </select>
        <input
          type="date"
          value={date}
          max={todayIso()}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none"
        />
        <div className="ml-auto">
          <Button accent={accent} onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending || !roster}>
            <Save size={15} /> {submitMutation.isPending ? 'Saving…' : 'Submit Attendance'}
          </Button>
        </div>
      </div>

      {submitMutation.isSuccess && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
          <CalendarCheck size={16} /> Attendance saved for {roster?.grade} - {roster?.section} on {date}.
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
          </div>
        ) : !roster || roster.records.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No students in this section" body="Pick a different grade/section above." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Admission No.</th>
                <th className="px-4 py-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {roster.records.map((r) => (
                <tr key={r.studentId} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-[var(--color-ink)]">{r.studentName}</td>
                  <td className="px-4 py-3 font-[var(--font-mono)] text-xs text-[var(--color-ink-muted)]">{r.admissionNo}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      {STATUS_OPTIONS.map((opt) => {
                        const active = draft[r.studentId] === opt.value
                        return (
                          <button
                            key={opt.value}
                            onClick={() => setDraft((d) => ({ ...d, [r.studentId]: opt.value }))}
                            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? opt.value === 'PRESENT'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : opt.value === 'ABSENT'
                                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                                  : 'border-amber-200 bg-amber-50 text-amber-700'
                                : 'border-[var(--color-border)] text-[var(--color-ink-muted)] hover:bg-slate-50'
                            }`}
                          >
                            <opt.icon size={12} /> {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {roster && (
        <p className="text-xs text-[var(--color-ink-muted)]">
          <Badge tone="info">{roster.records.length} students</Badge>{' '}
          — unmarked students default to Present until you change them, then hit Submit.
        </p>
      )}
    </div>
  )
}
