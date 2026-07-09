import type { ComponentType } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string
  delta?: string
  trend?: 'up' | 'down' | 'flat'
  icon: ComponentType<{ size?: number; className?: string }>
  accent: string
  soft: string
}

export function StatCard({ label, value, delta, trend, icon: Icon, accent, soft }: StatCardProps) {
  return (
    <div
      className="tab-notch relative rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] transition-transform hover:-translate-y-0.5"
      style={{ borderLeft: `3px solid ${accent}` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[var(--color-ink-muted)]">{label}</p>
          <p className="mt-2 font-[var(--font-display)] text-2xl font-semibold text-[var(--color-ink)]">
            {value}
          </p>
        </div>
        <span
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: soft, color: accent }}
        >
          <Icon size={20} />
        </span>
      </div>
      {delta && (
        <div className="mt-3 flex items-center gap-1 text-xs font-medium">
          {trend === 'up' && <TrendingUp size={14} className="text-[var(--color-success)]" />}
          {trend === 'down' && <TrendingDown size={14} className="text-[var(--color-danger)]" />}
          <span
            className={
              trend === 'up'
                ? 'text-[var(--color-success)]'
                : trend === 'down'
                ? 'text-[var(--color-danger)]'
                : 'text-[var(--color-ink-muted)]'
            }
          >
            {delta}
          </span>
        </div>
      )}
    </div>
  )
}
