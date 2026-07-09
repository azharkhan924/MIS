import { ComplaintSubmitAndTrack } from '@/components/complaints/ComplaintSubmitAndTrack'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function StudentComplaintsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Complaints</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Report an issue and track its status.</p>
      </div>
      <ComplaintSubmitAndTrack accent={ROLE_ACCENT.STUDENT.accent} />
    </div>
  )
}
