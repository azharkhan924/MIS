import { useQuery } from '@tanstack/react-query'
import { GraduationCap, Users, Bookmark, FileText } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { TrendBarChart, DonutChart } from '@/components/charts/TrendCharts'
import * as analyticsService from '@/services/analyticsService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function AnalyticsPage() {
  const accent = ROLE_ACCENT.ADMIN

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: analyticsService.getAnalyticsSummary,
  })

  if (isLoading || !analytics) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
      </div>
    )
  }

  const collectedPct = analytics.totalFeesTarget > 0 
    ? Math.round((analytics.totalFeesCollected / analytics.totalFeesTarget) * 100) 
    : 0

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">School Analytics</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Consolidated reporting dashboard for school metrics.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Students" value={String(analytics.totalStudents)} delta={`${analytics.totalClasses} classes`} icon={GraduationCap} accent={accent.accent} soft={accent.soft} />
        <StatCard label="Total Faculty" value={String(analytics.totalTeachers)} delta={`${analytics.totalSections} sections`} icon={Users} accent="#059669" soft="var(--color-teacher-soft)" />
        <StatCard label="Open Complaints" value={String(analytics.openComplaints)} delta="Action required" icon={Bookmark} accent="#E11D48" soft="var(--color-parent-soft)" />
        <StatCard label="Fee Collection" value={`₹${(analytics.totalFeesCollected / 100000).toFixed(1)}L`} delta={`${collectedPct}% of target`} icon={FileText} accent="#D97706" soft="var(--color-student-soft)" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
          <h3 className="mb-2 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Fee Target vs Collection</h3>
          <p className="text-xs text-[var(--color-ink-muted)] mb-4">Tracking target and actual collections in INR</p>
          <TrendBarChart
            labels={['Target Collection', 'Actual Collected']}
            datasets={[{
              label: 'Fees (₹)',
              data: [analytics.totalFeesTarget, analytics.totalFeesCollected],
              color: accent.accent,
            }]}
          />
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)] flex flex-col justify-between">
          <div>
            <h3 className="mb-2 font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">Registrations Breakdown</h3>
            <p className="text-xs text-[var(--color-ink-muted)] mb-4">Total students vs total faculty registrations</p>
          </div>
          <DonutChart
            labels={['Students', 'Faculty']}
            data={[analytics.totalStudents, analytics.totalTeachers]}
            colors={[accent.accent, '#059669']}
          />
        </div>
      </div>
    </div>
  )
}
