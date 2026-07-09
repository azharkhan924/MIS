import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Save, CheckCircle2, Building } from 'lucide-react'
import { Button } from '@/components/ui/Primitives'
import * as settingsService from '@/services/settingsService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function SettingsPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [success, setSuccess] = useState(false)

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsService.getSystemSettings,
  })

  const [form, setForm] = useState<Record<string, string>>({})

  // Sync loaded settings into local form state
  if (settings && Object.keys(form).length === 0) {
    setForm(settings)
  }

  const updateMutation = useMutation({
    mutationFn: () => settingsService.updateSystemSettings(form),
    onSuccess: (updated) => {
      queryClient.setQueryData(['settings'], updated)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    },
  })

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateMutation.mutate()
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">System Settings</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">Configure school profile details, term schedules, and preferences.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-3 mb-2">
            <Building className="text-[var(--color-ink-faint)]" size={18} />
            <h3 className="font-[var(--font-display)] text-sm font-semibold text-[var(--color-ink)]">School Identity</h3>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">School Name</label>
            <input
              required
              value={form.schoolName || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, schoolName: e.target.value }))}
              className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-sm outline-none focus:border-[var(--color-admin)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">School Address</label>
            <input
              required
              value={form.schoolAddress || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, schoolAddress: e.target.value }))}
              className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-sm outline-none focus:border-[var(--color-admin)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Contact Number</label>
              <input
                required
                value={form.schoolPhone || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, schoolPhone: e.target.value }))}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Contact Email</label>
              <input
                type="email"
                required
                value={form.schoolEmail || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, schoolEmail: e.target.value }))}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Current Term</label>
              <input
                required
                value={form.currentTerm || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, currentTerm: e.target.value }))}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Academic Year</label>
              <input
                required
                value={form.academicYear || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, academicYear: e.target.value }))}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          {success && (
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
              <CheckCircle2 size={16} /> School configuration saved successfully.
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-[var(--color-border)] mt-4">
            <Button type="submit" accent={accent} disabled={updateMutation.isPending}>
              <Save size={15} /> {updateMutation.isPending ? 'Saving…' : 'Save Configurations'}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
