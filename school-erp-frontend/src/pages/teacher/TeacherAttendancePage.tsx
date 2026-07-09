import { SectionAttendanceEditor } from '@/components/attendance/SectionAttendanceEditor'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function TeacherAttendancePage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Mark Attendance</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Pick a class, pick a date, mark who's here.</p>
      </div>
      <SectionAttendanceEditor accent={ROLE_ACCENT.TEACHER.accent} />
    </div>
  )
}
