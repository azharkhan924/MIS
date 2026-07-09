import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Primitives'
import { Layout, Check, Settings, Image, AlignCenter, AlignLeft } from 'lucide-react'
import { getExportSettings, saveExportSettings, type ExportTemplateSettings } from '@/utils/printExport'

interface ExportSettingsModalProps {
  onClose: () => void
  onConfirm: () => void
}

export function ExportSettingsModal({ onClose, onConfirm }: ExportSettingsModalProps) {
  const [settings, setSettings] = useState<ExportTemplateSettings>({
    template: 'modern',
    orientation: 'landscape',
    showLogo: true,
    headerAlignment: 'center'
  })

  useEffect(() => {
    setSettings(getExportSettings())
  }, [])

  const handleSave = () => {
    saveExportSettings(settings)
    onConfirm()
  }

  const templates: { id: ExportTemplateSettings['template']; label: string; desc: string }[] = [
    { id: 'modern', label: 'Modern Indigo', desc: 'Sans-serif typography with professional border styling' },
    { id: 'classic', label: 'Classic Serif', desc: 'Double lines and Georgia serif text for official boards' },
    { id: 'minimal', label: 'Minimal Monochrome', desc: 'High-contrast monospace layout optimized for ink-saving' }
  ]

  return (
    <Modal title="Export PDF Configurations" onClose={onClose}>
      <div className="space-y-5">
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)] flex items-center gap-1.5">
            <Layout size={14} /> Document Layout Template
          </label>
          <div className="grid grid-cols-1 gap-3">
            {templates.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => setSettings((s) => ({ ...s, template: tpl.id }))}
                className={`flex items-start justify-between rounded-xl border p-4 text-left transition-all ${
                  settings.template === tpl.id
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                    : 'border-[var(--color-border)] hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="font-semibold text-sm text-[var(--color-ink)]">{tpl.label}</div>
                  <div className="text-xs text-[var(--color-ink-muted)] mt-1">{tpl.desc}</div>
                </div>
                {settings.template === tpl.id && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                    <Check size={12} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
              Page Orientation
            </label>
            <select
              value={settings.orientation}
              onChange={(e) => setSettings((s) => ({ ...s, orientation: e.target.value as any }))}
              className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-sm outline-none bg-white focus:border-indigo-600"
            >
              <option value="landscape">Landscape (Recommended for Timetables)</option>
              <option value="portrait">Portrait (Recommended for Notices)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
              Header Alignment
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, headerAlignment: 'left' }))}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg border text-sm font-medium ${
                  settings.headerAlignment === 'left'
                    ? 'border-indigo-600 bg-indigo-50/30 text-indigo-700 font-semibold'
                    : 'border-[var(--color-border)] text-[var(--color-ink-muted)] hover:bg-slate-50'
                }`}
              >
                <AlignLeft size={14} /> Left
              </button>
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, headerAlignment: 'center' }))}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg border text-sm font-medium ${
                  settings.headerAlignment === 'center'
                    ? 'border-indigo-600 bg-indigo-50/30 text-indigo-700 font-semibold'
                    : 'border-[var(--color-border)] text-[var(--color-ink-muted)] hover:bg-slate-50'
                }`}
              >
                <AlignCenter size={14} /> Centered
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[var(--color-border)] p-3.5 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Image size={18} className="text-[var(--color-ink-muted)]" />
            <div>
              <div className="text-sm font-semibold text-[var(--color-ink)]">Include School Logo</div>
              <div className="text-xs text-[var(--color-ink-muted)]">Show the brand logo in the PDF letterhead</div>
            </div>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              checked={settings.showLogo}
              onChange={(e) => setSettings((s) => ({ ...s, showLogo: e.target.checked }))}
              className="peer sr-only"
            />
            <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-slate-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
          </label>
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-[var(--color-border)]">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1">
            <Settings size={15} /> Apply & Generate PDF
          </Button>
        </div>
      </div>
    </Modal>
  )
}
