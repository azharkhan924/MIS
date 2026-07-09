import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Calendar, Printer } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as noticeService from '@/services/noticeService'
import * as settingsService from '@/services/settingsService'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import { printExportHTML } from '@/utils/printExport'
import { ExportSettingsModal } from '@/components/ui/ExportSettingsModal'

export function NoticeBoardPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    title: '',
    body: '',
    category: 'General',
    audience: 'ADMIN,TEACHER,STUDENT,PARENT',
  })

  // Export settings states
  const [exportModalOpen, setExportModalOpen] = useState(false)
  const [selectedNoticeToPrint, setSelectedNoticeToPrint] = useState<any>(null)

  const { data: notices, isLoading } = useQuery({
    queryKey: ['notices'],
    queryFn: noticeService.listNotices,
  })

  const { data: systemSettings } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsService.getSystemSettings,
  })

  const createMutation = useMutation({
    mutationFn: () => noticeService.createNotice(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] })
      setModalOpen(false)
      setForm({
        title: '',
        body: '',
        category: 'General',
        audience: 'ADMIN,TEACHER,STUDENT,PARENT',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => noticeService.deleteNotice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] })
    },
  })

  const handlePrintNotice = (notice: any) => {
    setSelectedNoticeToPrint(notice)
    setExportModalOpen(true)
  }

  const triggerPrint = () => {
    if (!selectedNoticeToPrint) return
    const categoryClass = `badge-${selectedNoticeToPrint.category.toLowerCase()}`
    const htmlContent = `
      <div style="max-width: 650px; margin: 0 auto; line-height: 1.6;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px;">
          <span class="notice-badge ${categoryClass}">${selectedNoticeToPrint.category} Notice</span>
          <span style="font-size: 12px; color: #64748b;">Posted Date: <strong>${selectedNoticeToPrint.postedOn}</strong></span>
        </div>
        <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-bottom: 15px;">${selectedNoticeToPrint.title}</h2>
        <div style="font-size: 14px; color: #334155; white-space: pre-wrap; margin-bottom: 30px;">${selectedNoticeToPrint.body}</div>
        
        <div style="margin-top: 50px; display: flex; justify-content: space-between; align-items: flex-end;">
          <div>
            <div style="font-size: 12px; color: #64748b;">Target Audience:</div>
            <div style="font-size: 13px; font-weight: 600; color: #1e293b;">${selectedNoticeToPrint.audience}</div>
          </div>
          <div style="text-align: center;">
            <div style="border-bottom: 1px solid #94a3b8; width: 150px; margin-bottom: 5px;"></div>
            <div style="font-size: 12px; font-weight: 600; color: #0f172a;">Authorized Signature</div>
            <div style="font-size: 11px; color: #64748b;">School Administration</div>
          </div>
        </div>
      </div>
    `
    printExportHTML(`Notice: ${selectedNoticeToPrint.title}`, htmlContent, systemSettings)
    setExportModalOpen(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Notice Board</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Post general announcements, sports events, and exam details.</p>
        </div>
        <Button accent={accent} onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Post Announcement
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {isLoading ? (
          <div className="flex justify-center py-16 col-span-2">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
          </div>
        ) : !notices || notices.length === 0 ? (
          <div className="p-6 col-span-2">
            <EmptyState title="Notice board is empty" body="Post your first announcement to notify teachers, students, and parents." />
          </div>
        ) : (
          notices.map((notice) => (
            <div
              key={notice.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)] hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge tone={notice.category === 'Exam' ? 'danger' : notice.category === 'Fee' ? 'warning' : 'info'}>
                    {notice.category}
                  </Badge>
                  <span className="flex items-center gap-1 text-xs text-[var(--color-ink-muted)]">
                    <Calendar size={12} /> {notice.postedOn}
                  </span>
                </div>
                <h3 className="font-[var(--font-display)] text-base font-semibold text-[var(--color-ink)] mb-2">
                  {notice.title}
                </h3>
                <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed whitespace-pre-line">
                  {notice.body}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--color-border)] mt-4 pt-3 text-xs text-[var(--color-ink-muted)]">
                <div>Audience: <span className="font-semibold">{notice.audience}</span></div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handlePrintNotice(notice)}
                    className="flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                  >
                    <Printer size={13} /> Print
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete announcement "${notice.title}"?`)) {
                        deleteMutation.mutate(notice.id)
                      }
                    }}
                    className="flex items-center gap-1 font-semibold text-rose-600 hover:text-rose-700 transition-colors"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <Modal title="Create Announcement" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Announcement Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="E.g., Mid-Term Exam Schedules"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
              >
                {['General', 'Exam', 'Fee', 'Event', 'Holiday'].map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Target Audience</label>
              <input
                required
                value={form.audience}
                onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))}
                placeholder="E.g., ADMIN,TEACHER,STUDENT,PARENT"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Notice Details / Body</label>
              <textarea
                required
                rows={4}
                value={form.body}
                onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                placeholder="Enter full notice text here..."
                className="w-full rounded-lg border border-[var(--color-border)] p-3 text-sm outline-none focus:border-[var(--color-admin)] resize-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Posting…' : 'Post Notice'}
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
