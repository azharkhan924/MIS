import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Inbox } from 'lucide-react'

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' }) {
  const tones: Record<string, string> = {
    neutral: 'bg-slate-100 text-slate-600',
    success: 'bg-emerald-50 text-emerald-700',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-rose-50 text-rose-700',
    info: 'bg-blue-50 text-blue-700',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  accent?: string
}

export function Button({ variant = 'primary', accent, className = '', style, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
  if (variant === 'primary') {
    return (
      <button
        className={`${base} text-white shadow-sm hover:opacity-90 ${className}`}
        style={{ backgroundColor: accent || 'var(--color-admin)', ...style }}
        {...props}
      />
    )
  }
  if (variant === 'secondary') {
    return (
      <button
        className={`${base} border border-[var(--color-border-strong)] bg-white text-[var(--color-ink)] hover:bg-slate-50 ${className}`}
        {...props}
      />
    )
  }
  if (variant === 'danger') {
    return (
      <button
        className={`${base} bg-rose-600 text-white hover:bg-rose-700 ${className}`}
        {...props}
      />
    )
  }
  return (
    <button
      className={`${base} text-[var(--color-ink-muted)] hover:bg-slate-100 ${className}`}
      {...props}
    />
  )
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border-strong)] bg-white/60 px-6 py-16 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Inbox size={22} />
      </span>
      <h3 className="font-[var(--font-display)] text-base font-semibold text-[var(--color-ink)]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[var(--color-ink-muted)]">{body}</p>
    </div>
  )
}
