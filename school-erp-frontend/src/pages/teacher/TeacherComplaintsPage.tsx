import { ComplaintQueue } from '@/components/complaints/ComplaintQueue'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function TeacherComplaintsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Complaints</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Review and resolve complaints raised by students and parents.</p>
      </div>
      <ComplaintQueue accent={ROLE_ACCENT.TEACHER.accent} />
    </div>
  )
}
