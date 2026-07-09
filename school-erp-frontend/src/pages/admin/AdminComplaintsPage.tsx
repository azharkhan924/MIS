import { ComplaintQueue } from '@/components/complaints/ComplaintQueue'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function AdminComplaintsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Complaints</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">School-wide complaint queue.</p>
      </div>
      <ComplaintQueue accent={ROLE_ACCENT.ADMIN.accent} />
    </div>
  )
}
