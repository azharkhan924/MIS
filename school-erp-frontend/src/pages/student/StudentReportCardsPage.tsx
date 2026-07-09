import { useQuery } from '@tanstack/react-query'
import * as studentService from '@/services/studentService'
import { ReportCardView } from '@/components/marks/ReportCardView'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function StudentReportCardsPage() {
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: studentService.getMyProfile })

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Report Cards</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Published exam results, subject-by-subject.</p>
      </div>
      {me && <ReportCardView studentId={me.id} accent={ROLE_ACCENT.STUDENT.accent} />}
    </div>
  )
}
