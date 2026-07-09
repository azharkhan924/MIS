import { SectionAttendanceEditor } from '@/components/attendance/SectionAttendanceEditor'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function AdminAttendancePage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Attendance</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">School-wide view — mark or correct attendance for any section.</p>
      </div>
      <SectionAttendanceEditor accent={ROLE_ACCENT.ADMIN.accent} />
    </div>
  )
}
