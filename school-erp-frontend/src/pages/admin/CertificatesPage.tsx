import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Award, Calendar, FileText, Printer } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as certificateService from '@/services/certificateService'
import * as studentService from '@/services/studentService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function CertificatesPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [printModalOpen, setPrintModalOpen] = useState(false)
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [selectedCert, setSelectedCert] = useState<any>(null)
  const [cardTemplateTab, setCardTemplateTab] = useState<'cert' | 'idcard' | 'admit' | 'transport'>('cert')

  const [form, setForm] = useState({
    title: '',
    issueDate: new Date().toISOString().slice(0, 10),
    description: '',
  })

  const { data: students } = useQuery({
    queryKey: ['students-for-certs'],
    queryFn: () => studentService.listStudents({ pageSize: 100 }),
  })

  const { data: certs, isLoading } = useQuery({
    queryKey: ['certificates', selectedStudentId],
    queryFn: () => certificateService.listCertificatesForStudent(selectedStudentId),
    enabled: !!selectedStudentId,
  })

  // Set first student as selected initially
  if (!selectedStudentId && students?.items?.length) {
    setSelectedStudentId(students.items[0].id)
  }

  const currentStudentObj = (students?.items ?? []).find(s => s.id === selectedStudentId)

  const createMutation = useMutation({
    mutationFn: () => certificateService.issueCertificate({ ...form, studentId: selectedStudentId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates', selectedStudentId] })
      setModalOpen(false)
      setForm({
        title: '',
        issueDate: new Date().toISOString().slice(0, 10),
        description: '',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => certificateService.revokeCertificate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates', selectedStudentId] })
    },
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Student Certificates & Cards</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Issue academic excellence certificates and generate student ID cards, admit cards, or transport cards.</p>
        </div>
        <Button accent={accent} onClick={() => setModalOpen(true)} disabled={!selectedStudentId}>
          <Plus size={16} /> Issue Certificate
        </Button>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
        <label className="text-sm font-medium text-[var(--color-ink-muted)]">Select Student:</label>
        <select
          value={selectedStudentId}
          onChange={(e) => setSelectedStudentId(e.target.value)}
          className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none"
        >
          {(students?.items ?? []).map((s) => (
            <option key={s.id} value={s.id}>{s.name} (Grade {s.grade} - {s.section})</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
          </div>
        ) : !certs || certs.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No certificates issued" body="Choose a student above and issue their first certificate." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Certificate Title</th>
                <th className="px-4 py-3 font-medium">Issue Date</th>
                <th className="px-4 py-3 font-medium">Description / Notes</th>
                <th className="px-4 py-3 font-medium text-right font-semibold">Print & Actions</th>
              </tr>
            </thead>
            <tbody>
              {certs.map((cert) => (
                <tr key={cert.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
                      <Award size={15} className="text-amber-500" />
                      {cert.title}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1 font-mono text-xs"><Calendar size={12} /> {cert.issueDate}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)] max-w-xs truncate">{cert.description || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        accent={ROLE_ACCENT.ADMIN.accent}
                        onClick={() => {
                          setSelectedCert(cert)
                          setCardTemplateTab('cert')
                          setPrintModalOpen(true)
                        }}
                      >
                        <FileText size={13} /> View &amp; Print
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          if (confirm(`Revoke certificate "${cert.title}"?`)) {
                            deleteMutation.mutate(cert.id)
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 size={13} className="text-rose-600" /> Revoke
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
        <Modal title="Issue Student Certificate" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Certificate Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="E.g., Academic Excellence Awards"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Issue Date</label>
              <input
                type="date"
                required
                value={form.issueDate}
                onChange={(e) => setForm((f) => ({ ...f, issueDate: e.target.value }))}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Description / Notes</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Add certificate description (optional)..."
                className="w-full rounded-lg border border-[var(--color-border)] p-3 text-sm outline-none focus:border-[var(--color-admin)] resize-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Issuing…' : 'Issue Certificate'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* PRINT CARD AND CERTIFICATE PREVIEW MODAL */}
      {printModalOpen && selectedCert && currentStudentObj && (
        <Modal title="Certificate & Card Templates" onClose={() => setPrintModalOpen(false)}>
          <div className="space-y-5">
            {/* Template Selector Tabs */}
            <div className="flex border-b border-[var(--color-border)] gap-1 print:hidden">
              {[
                { id: 'cert', label: 'Certificate' },
                { id: 'idcard', label: 'Student ID Card' },
                { id: 'admit', label: 'Admit Card' },
                { id: 'transport', label: 'Transport Card' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setCardTemplateTab(tab.id as any)}
                  className={`px-3 py-1.5 text-xs font-semibold border-b-2 transition-colors ${
                    cardTemplateTab === tab.id
                      ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
                      : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Printable Frame wrapper */}
            <div className="border border-[var(--color-border)] rounded-xl bg-white p-6 flex justify-center items-center shadow-inner relative overflow-hidden">
              {/* Template Content */}
              {cardTemplateTab === 'cert' && (
                <div className="w-full max-w-2xl border-8 border-double border-[#C89A2B] bg-[#FFF9EF] p-8 text-center text-[var(--color-ink)] relative font-serif">
                  {/* Decorative corners */}
                  <div className="absolute top-2 left-2 border-l border-t border-[#C89A2B] w-6 h-6"></div>
                  <div className="absolute top-2 right-2 border-r border-t border-[#C89A2B] w-6 h-6"></div>
                  <div className="absolute bottom-2 left-2 border-l border-b border-[#C89A2B] w-6 h-6"></div>
                  <div className="absolute bottom-2 right-2 border-r border-b border-[#C89A2B] w-6 h-6"></div>

                  <img src="/logo.png" alt="Minha Logo" className="mx-auto h-12 w-12 object-contain mb-3" />
                  <h4 className="font-[var(--font-accent)] text-lg font-bold tracking-widest text-[#071D3A] uppercase leading-none">Minha</h4>
                  <p className="text-[9px] font-semibold tracking-widest text-[#C89A2B] uppercase mt-1 leading-none">International School</p>
                  <div className="h-px w-20 bg-[#C89A2B] mx-auto my-3"></div>

                  <h2 className="text-2xl font-bold tracking-wider text-[#9A7620] uppercase my-4">Certificate of Merit</h2>
                  <p className="text-xs italic text-[var(--color-ink-muted)] font-sans">This is proudly presented to</p>
                  <p className="text-xl font-bold border-b border-dashed border-[#C89A2B] inline-block px-10 py-1 my-3 text-[#071D3A]">
                    {currentStudentObj.name}
                  </p>
                  <p className="text-xs text-[var(--color-ink-muted)] font-sans max-w-md mx-auto leading-relaxed mt-2">
                    of <b>Grade {currentStudentObj.grade} (Section {currentStudentObj.section})</b> for outstanding achievement in <b>{selectedCert.title}</b>. Your dedication and hard work continue to inspire excellence at Minha International.
                  </p>
                  <p className="text-xs font-mono text-[var(--color-ink-muted)] mt-5">Date of Issue: {selectedCert.issueDate}</p>

                  <div className="flex justify-between items-end mt-8 px-6 text-[10px] font-sans text-[var(--color-ink-muted)]">
                    <div className="text-center">
                      <div className="border-t border-[#C89A2B]/40 pt-1 w-28">Class Teacher</div>
                    </div>
                    <div className="text-center">
                      <div className="border-t border-[#C89A2B]/40 pt-1 w-28">Principal</div>
                    </div>
                  </div>
                </div>
              )}

              {cardTemplateTab === 'idcard' && (
                <div className="w-64 border border-[#C89A2B] rounded-xl overflow-hidden bg-white shadow-md relative font-sans text-center pb-4 text-[var(--color-ink)]">
                  {/* ID Header */}
                  <div className="bg-[#071D3A] text-[#FFF9EF] py-3.5 px-2 relative border-b border-[#C89A2B]/40">
                    <img src="/logo.png" alt="Minha Logo" className="h-7 w-7 object-contain mx-auto mb-1" />
                    <h5 className="font-[var(--font-accent)] text-xs font-bold uppercase tracking-wider">Minha International</h5>
                    <p className="text-[7px] font-mono text-[#E4C567] tracking-widest leading-none mt-0.5">STUDENT IDENTITY CARD</p>
                  </div>
                  {/* Photo Frame */}
                  <div className="my-4 mx-auto w-24 h-28 border border-dashed border-[#C89A2B] rounded-md bg-[#FFF9EF] flex items-center justify-center text-[10px] text-[var(--color-ink-muted)] relative overflow-hidden">
                    <span className="opacity-40">Photo Slot</span>
                  </div>
                  {/* Student Details */}
                  <h4 className="font-bold text-sm text-[#071D3A] px-2">{currentStudentObj.name}</h4>
                  <p className="text-[10px] text-[#C89A2B] font-semibold uppercase mt-0.5">Grade {currentStudentObj.grade} - Section {currentStudentObj.section}</p>
                  
                  <div className="text-left mt-3 px-5 space-y-1 text-[10px] text-[var(--color-ink-muted)] font-mono border-t pt-3 border-slate-100">
                    <div><b>Roll No:</b> {currentStudentObj.rollNumber || 'MIN-4809'}</div>
                    <div><b>Reg No:</b> REG-{currentStudentObj.id.slice(0, 5).toUpperCase()}</div>
                    <div><b>Contact:</b> {currentStudentObj.guardianPhone || '+91 7470724809'}</div>
                  </div>

                  <div className="mt-4 px-5 flex justify-end">
                    <div className="text-[8px] text-center border-t border-slate-300 w-20 pt-0.5 text-slate-400 font-medium">Principal</div>
                  </div>
                </div>
              )}

              {cardTemplateTab === 'admit' && (
                <div className="w-full max-w-md border border-[#071D3A] rounded-xl bg-white p-5 font-sans text-xs text-[var(--color-ink)] relative">
                  {/* Admit Card Header */}
                  <div className="flex justify-between items-start border-b pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <img src="/logo.png" alt="Minha Logo" className="h-9 w-9 object-contain" />
                      <div>
                        <h4 className="font-bold text-sm text-[#071D3A] leading-tight">Minha International</h4>
                        <p className="text-[8px] text-[var(--color-ink-muted)] uppercase tracking-wider">Mandsaur (M.P.)</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="bg-[#C89A2B]/15 border border-[#C89A2B]/30 px-2 py-0.5 rounded text-[8px] font-bold text-[#9A7620] uppercase tracking-wide">
                        Exam Admit Card
                      </span>
                    </div>
                  </div>

                  {/* Student Profile Info */}
                  <div className="grid grid-cols-2 gap-y-1.5 border-b pb-3 mb-3">
                    <div><b>Name:</b> {currentStudentObj.name}</div>
                    <div><b>Roll No:</b> {currentStudentObj.rollNumber || 'MIN-4809'}</div>
                    <div><b>Grade:</b> {currentStudentObj.grade} ({currentStudentObj.section})</div>
                    <div><b>Seat No:</b> SEAT-{currentStudentObj.id.slice(0, 4).toUpperCase()}</div>
                  </div>

                  {/* Timetable slots */}
                  <div className="mb-3">
                    <h5 className="font-bold text-[9px] uppercase tracking-wider text-[var(--color-ink-muted)] mb-1.5">Exam Timetable</h5>
                    <table className="w-full border-collapse border text-[9px] text-left">
                      <thead>
                        <tr className="bg-slate-50 border-b">
                          <th className="p-1 border-r font-semibold">Subject</th>
                          <th className="p-1 border-r font-semibold">Date</th>
                          <th className="p-1 font-semibold">Timing</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="p-1 border-r font-medium">English Language</td>
                          <td className="p-1 border-r font-mono">14-Mar-2026</td>
                          <td className="p-1 font-mono">09:00 AM - 12:00 PM</td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-1 border-r font-medium">Mathematics</td>
                          <td className="p-1 border-r font-mono">16-Mar-2026</td>
                          <td className="p-1 font-mono">09:00 AM - 12:00 PM</td>
                        </tr>
                        <tr>
                          <td className="p-1 border-r font-medium">Islamic Studies</td>
                          <td className="p-1 border-r font-mono">18-Mar-2026</td>
                          <td className="p-1 font-mono">09:00 AM - 11:30 AM</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Candidate Instructions */}
                  <div className="text-[8px] text-[var(--color-ink-muted)] space-y-0.5 border-t pt-2">
                    <p className="font-bold uppercase tracking-wider">Candidate Instructions:</p>
                    <p>1. Carry this admit card and student ID card to every exam session.</p>
                    <p>2. Arrive at least 15 minutes before the exam commencement.</p>
                  </div>
                </div>
              )}

              {cardTemplateTab === 'transport' && (
                <div className="w-64 border border-blue-500 rounded-xl overflow-hidden bg-white shadow-md relative font-sans text-center pb-4 text-[var(--color-ink)]">
                  {/* Card Header */}
                  <div className="bg-[#0E2E56] text-[#FFF9EF] py-3.5 px-2 relative border-b border-[#C89A2B]/40">
                    <img src="/logo.png" alt="Minha Logo" className="h-7 w-7 object-contain mx-auto mb-1" />
                    <h5 className="font-[var(--font-accent)] text-xs font-bold uppercase tracking-wider">Minha International</h5>
                    <p className="text-[7px] font-mono text-[#E4C567] tracking-widest leading-none mt-0.5">STUDENT TRANSPORT PASS</p>
                  </div>
                  {/* Photo Slot */}
                  <div className="my-4 mx-auto w-24 h-24 border border-dashed border-blue-500/40 rounded-full bg-[#FFF9EF] flex items-center justify-center text-[10px] text-[var(--color-ink-muted)]">
                    <span>Bus Logo</span>
                  </div>
                  {/* Student Details */}
                  <h4 className="font-bold text-sm text-[#071D3A] px-2">{currentStudentObj.name}</h4>
                  <p className="text-[10px] text-[var(--color-ink-muted)] mt-0.5">Grade {currentStudentObj.grade} - Section {currentStudentObj.section}</p>
                  
                  <div className="text-left mt-3 px-5 space-y-1.5 text-[10px] text-[var(--color-ink-muted)] font-mono border-t pt-3 border-slate-100">
                    <div><b>Bus Code:</b> BUS-ROUTE-4</div>
                    <div><b>Stops:</b> Shalimar Colony</div>
                    <div><b>Driver Contact:</b> +91 9988776655</div>
                  </div>

                  <div className="mt-4 px-5 flex justify-end">
                    <div className="text-[8px] text-center border-t border-slate-300 w-20 pt-0.5 text-slate-400 font-medium">Principal</div>
                  </div>
                </div>
              )}
            </div>

            {/* Print actions */}
            <div className="flex justify-end gap-2 pt-2 print:hidden">
              <Button variant="secondary" onClick={() => setPrintModalOpen(false)}>
                Cancel
              </Button>
              <Button accent={accent} onClick={() => window.print()}>
                <Printer size={16} /> Print Document
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
