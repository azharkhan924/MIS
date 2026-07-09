import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import * as studentService from '@/services/studentService'
import { ReportCardView } from '@/components/marks/ReportCardView'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import { EmptyState } from '@/components/ui/Primitives'

export function ParentReportCardsPage() {
  const [childId, setChildId] = useState('')
  const { data: children } = useQuery({ queryKey: ['my-children'], queryFn: studentService.getMyChildren })
  const activeChildId = childId || children?.[0]?.id || ''

  if (children && children.length === 0) {
    return <EmptyState title="No linked children found" body="Contact the school office to link your account to your child's record." />
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Report Cards</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Published exam results, subject-by-subject.</p>
      </div>
      {children && children.length > 1 && (
        <select
          value={activeChildId}
          onChange={(e) => setChildId(e.target.value)}
          className="rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none"
        >
          {children.map((c) => <option key={c.id} value={c.id}>{c.name} — Grade {c.grade} - {c.section}</option>)}
        </select>
      )}
      {activeChildId && <ReportCardView studentId={activeChildId} accent={ROLE_ACCENT.PARENT.accent} />}
    </div>
  )
}
