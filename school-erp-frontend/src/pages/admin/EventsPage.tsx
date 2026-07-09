import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Calendar, MapPin, Printer } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as eventService from '@/services/eventService'
import * as settingsService from '@/services/settingsService'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import { printExportHTML } from '@/utils/printExport'
import { ExportSettingsModal } from '@/components/ui/ExportSettingsModal'

export function EventsPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    eventDate: new Date().toISOString().slice(0, 10),
    location: '',
  })

  // Export settings states
  const [exportModalOpen, setExportModalOpen] = useState(false)
  const [selectedEventToPrint, setSelectedEventToPrint] = useState<any>(null)

  const { data: events, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: eventService.listEvents,
  })

  const { data: systemSettings } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsService.getSystemSettings,
  })

  const createMutation = useMutation({
    mutationFn: () => eventService.createEvent(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] })
      setModalOpen(false)
      setForm({
        title: '',
        description: '',
        eventDate: new Date().toISOString().slice(0, 10),
        location: '',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => eventService.deleteEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] })
    },
  })

  const handlePrintEvent = (event: any) => {
    setSelectedEventToPrint(event)
    setExportModalOpen(true)
  }

  const triggerPrint = () => {
    if (!selectedEventToPrint) return
    const htmlContent = `
      <div style="max-width: 650px; margin: 0 auto; line-height: 1.6;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px;">
          <span class="notice-badge badge-event">School Event Announcement</span>
        </div>
        
        <h2 style="font-size: 22px; font-weight: 700; color: #4f46e5; margin-bottom: 20px;">${selectedEventToPrint.title}</h2>
        
        <div style="background-color: #f8fafc; border-radius: 12px; padding: 20px; border: 1px solid #e2e8f0; margin-bottom: 25px; display: grid; grid-template-cols: 1fr; gap: 12px;">
          <div style="font-size: 13px; color: #475569; display: flex; align-items: center; gap: 8px;">
            <span>📅</span> <strong>Event Date:</strong> ${selectedEventToPrint.eventDate}
          </div>
          <div style="font-size: 13px; color: #475569; display: flex; align-items: center; gap: 8px;">
            <span>📍</span> <strong>Venue / Location:</strong> ${selectedEventToPrint.location}
          </div>
        </div>

        <div style="font-size: 14px; color: #334155; white-space: pre-wrap; margin-bottom: 40px; line-height: 1.7;">
          ${selectedEventToPrint.description || 'No description provided.'}
        </div>

        <div style="border-top: 1px dashed #cbd5e1; padding-top: 25px; display: flex; justify-content: space-between; align-items: flex-end; margin-top: 50px;">
          <div>
            <div style="font-size: 12px; color: #64748b;">For inquiries:</div>
            <div style="font-size: 13px; font-weight: 600; color: #1e293b;">School Administration Desk</div>
          </div>
          <div style="text-align: center;">
            <div style="border-bottom: 1px solid #94a3b8; width: 150px; margin-bottom: 5px;"></div>
            <div style="font-size: 12px; font-weight: 600; color: #0f172a;">Authorized Signature</div>
            <div style="font-size: 11px; color: #64748b;">Organizing Committee</div>
          </div>
        </div>
      </div>
    `
    printExportHTML(`Event: ${selectedEventToPrint.title}`, htmlContent, systemSettings)
    setExportModalOpen(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">School Events</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Plan and publish physical PTA meetings, Sports Day, and cultural galas.</p>
        </div>
        <Button accent={accent} onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Schedule Event
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
          </div>
        ) : !events || events.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No events planned" body="Schedule your first school event above." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Event Title</th>
                <th className="px-4 py-3 font-medium">Scheduled Date</th>
                <th className="px-4 py-3 font-medium">Venue / Location</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">{event.title}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1 font-mono text-xs"><Calendar size={12} /> {event.eventDate}</span>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1"><MapPin size={12} /> {event.location}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)] max-w-xs truncate">{event.description || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => handlePrintEvent(event)}
                        className="flex items-center gap-1"
                      >
                        <Printer size={13} /> Print
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          if (confirm(`Cancel event "${event.title}"?`)) {
                            deleteMutation.mutate(event.id)
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 size={13} className="text-rose-600" /> Cancel
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title="Schedule Event" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Event Name / Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="E.g., Independence Day Parade"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Scheduled Date</label>
                <input
                  type="date"
                  required
                  value={form.eventDate}
                  onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Venue / Location</label>
                <input
                  required
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  placeholder="E.g., School Auditorium"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Event Description (Optional)</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Details about program, Chief Guest, etc."
                className="w-full rounded-lg border border-[var(--color-border)] p-3 text-sm outline-none focus:border-[var(--color-admin)] resize-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Scheduling…' : 'Schedule Event'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Export Settings Modal */}
      {exportModalOpen && (
        <ExportSettingsModal
          onClose={() => setExportModalOpen(false)}
          onConfirm={triggerPrint}
        />
      )}
    </div>
  )
}
