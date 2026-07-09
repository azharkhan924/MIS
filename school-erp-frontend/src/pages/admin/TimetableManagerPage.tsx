import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, CalendarDays, Clock, MapPin, Pencil, Printer, Settings } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as sectionService from '@/services/sectionService'
import * as examService from '@/services/examService'
import * as timetableService from '@/services/timetableService'
import * as examTimetableService from '@/services/examTimetableService'
import * as teacherService from '@/services/teacherService'
import * as settingsService from '@/services/settingsService'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import type { Exam, SectionInfo } from '@/types'
import { printExportHTML } from '@/utils/printExport'
import { ExportSettingsModal } from '@/components/ui/ExportSettingsModal'

export function TimetableManagerPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'daily' | 'exams'>('daily')

  // Daily timetable states
  const [selectedSectionId, setSelectedSectionId] = useState('')
  const [dailyModalOpen, setDailyModalOpen] = useState(false)
  const [dailyForm, setDailyForm] = useState({
    dayOfWeek: 'Monday',
    time: '',
    subject: '',
    room: '',
    teacherId: '',
  })

  // Teacher availability state inside modal
  const [teachersAvailability, setTeachersAvailability] = useState<any[]>([])

  // Exam timetable states
  const [selectedExamId, setSelectedExamId] = useState('')
  const [examModalOpen, setExamModalOpen] = useState(false)
  const [examForm, setExamForm] = useState({
    subject: '',
    examDate: new Date().toISOString().slice(0, 10),
    time: '',
    room: '',
  })

  // Multi-exam printing selector state
  const [examPrintSelectorOpen, setExamPrintSelectorOpen] = useState(false)
  const [selectedExamsToPrint, setSelectedExamsToPrint] = useState<string[]>([])

  // General export configuration states
  const [exportModalOpen, setExportModalOpen] = useState(false)
  const [exportTitle, setExportTitle] = useState('')
  const [exportContent, setExportContent] = useState('')

  // Queries
  const { data: sections } = useQuery<SectionInfo[], Error>({
    queryKey: ['sections-for-admin-tt'],
    queryFn: () => sectionService.listSections(),
  })

  const { data: exams } = useQuery<Exam[], Error>({
    queryKey: ['exams-for-admin-tt'],
    queryFn: () => examService.listExams(),
  })

  const { data: systemSettings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsService.getSystemSettings(),
  })

  const activeSectionId = selectedSectionId || sections?.[0]?.id || ''
  const activeExamId = selectedExamId || exams?.[0]?.id || ''

  const { data: dailySchedule, isLoading: dailyLoading } = useQuery({
    queryKey: ['timetable-daily', activeSectionId],
    queryFn: () => timetableService.getTimetableBySection(activeSectionId),
    enabled: !!activeSectionId,
  })

  const { data: examSchedule, isLoading: examsLoading } = useQuery({
    queryKey: ['timetable-exams', activeExamId],
    queryFn: () => examTimetableService.getExamTimetable(activeExamId),
    enabled: !!activeExamId,
  })

  // Sync first items
  useEffect(() => {
    if (sections && sections.length > 0 && !selectedSectionId) {
      setSelectedSectionId(sections[0].id)
    }
  }, [sections, selectedSectionId])

  useEffect(() => {
    if (exams && exams.length > 0 && !selectedExamId) {
      setSelectedExamId(exams[0].id)
    }
  }, [exams, selectedExamId])

  // Fetch teacher availability dynamically inside modal
  useEffect(() => {
    if (dailyModalOpen && dailyForm.dayOfWeek && dailyForm.time) {
      teacherService.getTeacherAvailability(dailyForm.dayOfWeek, dailyForm.time)
        .then((res) => setTeachersAvailability(res))
        .catch((err) => console.error(err))
    } else {
      setTeachersAvailability([])
    }
  }, [dailyModalOpen, dailyForm.dayOfWeek, dailyForm.time])

  // Mutations
  const createDailyMutation = useMutation({
    mutationFn: () => timetableService.createTimetableEntry({ ...dailyForm, sectionId: activeSectionId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timetable-daily', activeSectionId] })
      setDailyModalOpen(false)
      setDailyForm({ dayOfWeek: 'Monday', time: '', subject: '', room: '', teacherId: '' })
    },
  })

  const deleteDailyMutation = useMutation({
    mutationFn: (id: string) => timetableService.deleteTimetableEntry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timetable-daily', activeSectionId] })
    },
  })

  const [editingDailyEntryId, setEditingDailyEntryId] = useState<string | null>(null)

  const updateDailyMutation = useMutation({
    mutationFn: () => timetableService.updateTimetableEntry(editingDailyEntryId!, { ...dailyForm, sectionId: activeSectionId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timetable-daily', activeSectionId] })
      setDailyModalOpen(false)
      setEditingDailyEntryId(null)
      setDailyForm({ dayOfWeek: 'Monday', time: '', subject: '', room: '', teacherId: '' })
    },
  })

  const handleEditCell = (entry: any) => {
    setEditingDailyEntryId(entry.id)
    setDailyForm({
      dayOfWeek: entry.dayOfWeek,
      time: entry.time,
      subject: entry.subject,
      room: entry.room,
      teacherId: entry.teacherId || '',
    })
    setDailyModalOpen(true)
  }

  const createExamMutation = useMutation({
    mutationFn: () => examTimetableService.createExamTimetableEntry({ ...examForm, examId: activeExamId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timetable-exams', activeExamId] })
      setExamModalOpen(false)
      setExamForm({ subject: '', examDate: new Date().toISOString().slice(0, 10), time: '', room: '' })
    },
  })

  const deleteExamMutation = useMutation({
    mutationFn: (id: string) => examTimetableService.deleteExamTimetableEntry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timetable-exams', activeExamId] })
    },
  })

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

  const allTimeSlots = Array.from(new Set(
    ((dailySchedule ?? []) as any[]).map((e) => e.time)
  )).sort((a, b) => {
    const toMinutes = (timeStr: string) => {
      const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i)
      if (!match) {
        const num = parseFloat(timeStr)
        return isNaN(num) ? 9999 : num * 60
      }
      let hours = parseInt(match[1])
      const minutes = parseInt(match[2])
      const ampm = match[3].toUpperCase()
      if (ampm === 'PM' && hours < 12) hours += 12
      if (ampm === 'AM' && hours === 12) hours = 0
      return hours * 60 + minutes
    }
    return toMinutes(a) - toMinutes(b)
  })

  const handleAddCell = (day: string, time: string) => {
    setDailyForm({
      dayOfWeek: day,
      time: time,
      subject: '',
      room: '',
      teacherId: '',
    })
    setDailyModalOpen(true)
  }

  // Export Daily Schedule
  const handleExportDaily = () => {
    const selectedSectionName = sections?.find((s) => s.id === activeSectionId)
    const sectionLabel = selectedSectionName 
      ? `Grade ${selectedSectionName.grade} - ${selectedSectionName.section}`
      : ''
    
    let rowsHtml = ''
    allTimeSlots.forEach((timeSlot) => {
      let cellsHtml = `<td><strong>${timeSlot}</strong></td>`
      daysOfWeek.forEach((day) => {
        const entry = dailySchedule?.find(
          (e) => e.dayOfWeek.toLowerCase() === day.toLowerCase() && e.time === timeSlot
        )
        if (entry) {
          cellsHtml += `
            <td class="grid-cell-occupied">
              <div style="font-weight: bold; margin-bottom: 2px;">${entry.subject}</div>
              ${entry.teacherName ? `<div style="font-size: 10px; color: #4f46e5; margin-bottom: 2px;">👨‍🏫 ${entry.teacherName}</div>` : ''}
              <div style="font-size: 10px; color: #64748b;">📍 ${entry.room}</div>
            </td>
          `
        } else {
          cellsHtml += `<td class="grid-cell-empty">-</td>`
        }
      })
      rowsHtml += `<tr>${cellsHtml}</tr>`
    })

    const tableHtml = `
      <div style="margin-bottom: 15px; font-weight: 600; font-size: 14px;">Daily Class Schedule for: ${sectionLabel}</div>
      <table>
        <thead>
          <tr>
            <th>Time Slot</th>
            ${daysOfWeek.map((day) => `<th>${day}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    `

    setExportTitle(`Daily Class Timetable - ${sectionLabel}`)
    setExportContent(tableHtml)
    setExportModalOpen(true)
  }

  // Export Exam Schedule (Multi-grade support)
  const handleExportExams = async () => {
    if (selectedExamsToPrint.length === 0) {
      alert("Please select at least one exam class to print.")
      return
    }
    
    try {
      const results = await Promise.all(
        selectedExamsToPrint.map(async (examId) => {
          const examObj = exams?.find((ex) => ex.id === examId)
          const entries = await examTimetableService.getExamTimetable(examId)
          return { exam: examObj, entries }
        })
      )

      let htmlContent = ''
      results.forEach(({ exam, entries }) => {
        if (!exam) return
        htmlContent += `
          <div style="margin-bottom: 30px;">
            <h3 style="font-size: 15px; font-weight: 700; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 12px; color: #1e293b;">
              ${exam.name} (${exam.term}) - Grade ${exam.grade}
            </h3>
        `
        if (entries.length === 0) {
          htmlContent += `<p style="font-size: 12px; color: #64748b; font-style: italic; margin-bottom: 10px;">No exam slots scheduled for this grade.</p></div>`
          return
        }

        htmlContent += `
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Exam Date</th>
                <th style="width: 35%;">Subject</th>
                <th style="width: 25%;">Time / Duration</th>
                <th style="width: 15%;">Room / Hall</th>
              </tr>
            </thead>
            <tbody>
              ${entries.map(e => `
                <tr>
                  <td><strong>${e.examDate}</strong></td>
                  <td>${e.subject}</td>
                  <td>${e.time}</td>
                  <td>${e.room}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          </div>
        `
      })

      setExamPrintSelectorOpen(false)
      setExportTitle("Term Examination Schedules")
      setExportContent(htmlContent)
      setExportModalOpen(true)
    } catch (err) {
      console.error(err)
      alert("Failed to load exam timetable entries.")
    }
  }

  const triggerPDFPrint = () => {
    printExportHTML(exportTitle, exportContent, systemSettings)
    setExportModalOpen(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Schedule & Timetables</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Configure weekly class schedules and term examination timetables.</p>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === 'daily' && activeSectionId && (
            <>
              <Button variant="secondary" onClick={handleExportDaily} className="flex items-center gap-1">
                <Printer size={15} /> Export PDF
              </Button>
              <Button accent={accent} onClick={() => setDailyModalOpen(true)}>
                <Plus size={16} /> Add Class Entry
              </Button>
            </>
          )}
          {activeTab === 'exams' && activeExamId && (
            <>
              <Button variant="secondary" onClick={() => {
                setSelectedExamsToPrint([activeExamId])
                setExamPrintSelectorOpen(true)
              }} className="flex items-center gap-1">
                <Printer size={15} /> Print Exam Schedules
              </Button>
              <Button accent={accent} onClick={() => setExamModalOpen(true)}>
                <Plus size={16} /> Add Exam Slot
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--color-border)]">
        <button
          onClick={() => setActiveTab('daily')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'daily'
              ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Daily Class Timetable
        </button>
        <button
          onClick={() => setActiveTab('exams')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'exams'
              ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Exam Timetable
        </button>
      </div>

      {activeTab === 'daily' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
            <label className="text-sm font-medium text-[var(--color-ink-muted)]">Select Section:</label>
            <select
              value={activeSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none font-semibold text-[var(--color-ink)]"
            >
              {(sections ?? []).map((s) => (
                <option key={s.id} value={s.id}>Grade {s.grade} - {s.section}</option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
            {dailyLoading && (
              <div className="flex justify-center py-16">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
              </div>
            )}

            {!dailyLoading && (!dailySchedule || dailySchedule.length === 0) ? (
              <div className="p-6">
                <EmptyState title="No classes scheduled yet" body="Click the 'Add Class Entry' button above to schedule your first class for this section." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                      <th className="px-4 py-3 font-medium min-w-[120px]">Time Slot</th>
                      {daysOfWeek.map((day) => (
                        <th key={day} className="px-4 py-3 font-medium min-w-[150px]">{day}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {allTimeSlots.map((timeSlot) => (
                      <tr key={timeSlot} className="hover:bg-slate-50/50">
                        <td className="px-4 py-4 font-mono text-xs font-semibold text-[var(--color-ink)] bg-slate-50/30 border-r border-[var(--color-border)]">
                          {timeSlot}
                        </td>
                        {daysOfWeek.map((day) => {
                          const entry = dailySchedule?.find(
                            (e) => e.dayOfWeek.toLowerCase() === day.toLowerCase() && e.time === timeSlot
                          )

                          return (
                            <td key={day} className="px-3 py-3 relative border-r border-[var(--color-border)] last:border-r-0">
                              {entry ? (
                                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1 relative group shadow-sm transition-all hover:shadow-md hover:border-slate-300">
                                  <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 flex items-center gap-1 bg-white border border-slate-200 rounded p-0.5 shadow-sm transition-opacity">
                                    <button
                                      onClick={() => handleEditCell(entry)}
                                      className="text-slate-500 hover:text-slate-700 p-0.5 rounded hover:bg-slate-100"
                                      title="Edit entry"
                                    >
                                      <Pencil size={11} />
                                    </button>
                                    <button
                                      onClick={() => {
                                        if (confirm(`Delete class entry for "${entry.subject}" on ${day} at ${timeSlot}?`)) {
                                          deleteDailyMutation.mutate(entry.id)
                                        }
                                      }}
                                      className="text-rose-500 hover:text-rose-700 p-0.5 rounded hover:bg-rose-50"
                                      title="Delete entry"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  </div>
                                  <div className="font-semibold text-xs text-[var(--color-ink)] pr-8">{entry.subject}</div>
                                  {entry.teacherName && (
                                    <div className="text-[10px] text-indigo-600 font-semibold flex items-center gap-1">
                                      <span>👨‍🏫</span> <span>{entry.teacherName}</span>
                                    </div>
                                  )}
                                  <div className="flex items-center gap-1 text-[10px] text-[var(--color-ink-muted)]">
                                    <Clock size={10} /> {entry.time}
                                  </div>
                                  <div className="flex items-center gap-1 text-[10px] text-[var(--color-ink-muted)]">
                                    <MapPin size={10} /> {entry.room}
                                  </div>
                                </div>
                              ) : (
                                <button
                                  onClick={() => handleAddCell(day, timeSlot)}
                                  className="w-full py-3.5 border border-dashed border-slate-200 rounded-lg hover:border-slate-300 hover:bg-slate-50 flex items-center justify-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-all opacity-20 hover:opacity-100"
                                >
                                  <Plus size={12} /> Add
                                </button>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
            <label className="text-sm font-medium text-[var(--color-ink-muted)]">Select Exam:</label>
            <select
              value={activeExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none font-semibold text-[var(--color-ink)]"
            >
              {(exams ?? []).map((ex: Exam) => (
                <option key={ex.id} value={ex.id}>{ex.name} ({ex.term}) - Grade {ex.grade}</option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
            {examsLoading ? (
              <div className="flex justify-center py-16">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
              </div>
            ) : !examSchedule || examSchedule.length === 0 ? (
              <div className="p-6">
                <EmptyState title="No exam slots scheduled" body="Schedule the first exam date slot above." />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                    <th className="px-4 py-3 font-medium">Exam Date</th>
                    <th className="px-4 py-3 font-medium">Subject</th>
                    <th className="px-4 py-3 font-medium">Time / Duration</th>
                    <th className="px-4 py-3 font-medium">Room / Hall No.</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {examSchedule.map((entry) => (
                    <tr key={entry.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">{entry.examDate}</td>
                      <td className="px-4 py-3 text-[var(--color-ink-muted)]">{entry.subject}</td>
                      <td className="px-4 py-3 text-[var(--color-ink-muted)] font-mono text-xs">{entry.time}</td>
                      <td className="px-4 py-3 text-[var(--color-ink-muted)]">{entry.room}</td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          onClick={() => {
                            if (confirm(`Remove slot for "${entry.subject}"?`)) {
                              deleteExamMutation.mutate(entry.id)
                            }
                          }}
                          disabled={deleteExamMutation.isPending}
                        >
                          <Trash2 size={13} className="text-rose-600" /> Remove
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Daily Class Entry Modal */}
      {dailyModalOpen && (
        <Modal
          title={editingDailyEntryId ? "Edit Class Timetable Entry" : "Add Class Timetable Entry"}
          onClose={() => {
            setDailyModalOpen(false)
            setEditingDailyEntryId(null)
            setDailyForm({ dayOfWeek: 'Monday', time: '', subject: '', room: '', teacherId: '' })
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (editingDailyEntryId) {
                updateDailyMutation.mutate()
              } else {
                createDailyMutation.mutate()
              }
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Day of Week</label>
                <select
                  value={dailyForm.dayOfWeek}
                  onChange={(e) => setDailyForm((f) => ({ ...f, dayOfWeek: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                >
                  {daysOfWeek.map((day) => <option key={day} value={day}>{day}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Class Time</label>
                <input
                  required
                  value={dailyForm.time}
                  onChange={(e) => setDailyForm((f) => ({ ...f, time: e.target.value }))}
                  placeholder="e.g. 08:30 AM"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Subject / Activity</label>
                <input
                  required
                  value={dailyForm.subject}
                  onChange={(e) => setDailyForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="e.g. Mathematics, Lunch, Assembly"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Room / Location</label>
                <input
                  required
                  value={dailyForm.room}
                  onChange={(e) => setDailyForm((f) => ({ ...f, room: e.target.value }))}
                  placeholder="e.g. Room 204, Ground, Hall"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Assign Teacher (Optional)</label>
              <select
                value={dailyForm.teacherId}
                onChange={(e) => setDailyForm((f) => ({ ...f, teacherId: e.target.value }))}
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none bg-white"
              >
                <option value="">No teacher assigned (e.g. Assembly, Lunch, or Free period)</option>
                {teachersAvailability.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} {t.subjectSpecialization ? `(${t.subjectSpecialization})` : ''} — {t.busy ? `🔴 Busy with ${t.busyWith} in ${t.busySection}` : '🟢 Free'}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createDailyMutation.isPending || updateDailyMutation.isPending}>
                {createDailyMutation.isPending || updateDailyMutation.isPending ? 'Saving…' : 'Save Entry'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Exam Entry Modal */}
      {examModalOpen && (
        <Modal title="Add Exam Timetable Entry" onClose={() => setExamModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createExamMutation.mutate()
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Exam Date</label>
                <input
                  type="date"
                  required
                  value={examForm.examDate}
                  onChange={(e) => setExamForm((f) => ({ ...f, examDate: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Exam Time / Duration</label>
                <input
                  required
                  value={examForm.time}
                  onChange={(e) => setExamForm((f) => ({ ...f, time: e.target.value }))}
                  placeholder="e.g. 09:00 AM - 12:00 PM"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Subject</label>
                <input
                  required
                  value={examForm.subject}
                  onChange={(e) => setExamForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="e.g. Science"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Room / Hall No.</label>
                <input
                  required
                  value={examForm.room}
                  onChange={(e) => setExamForm((f) => ({ ...f, room: e.target.value }))}
                  placeholder="e.g. Hall A"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createExamMutation.isPending}>
                {createExamMutation.isPending ? 'Saving…' : 'Save Slot'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Select Which Classes to Export (Exams) */}
      {examPrintSelectorOpen && (
        <Modal title="Select Exams / Classes to Print" onClose={() => setExamPrintSelectorOpen(false)}>
          <div className="space-y-4">
            <p className="text-xs text-[var(--color-ink-muted)]">Choose which term examination schedules you want to print together on the notice board.</p>
            <div className="max-h-60 overflow-y-auto border border-[var(--color-border)] rounded-lg divide-y divide-[var(--color-border)]">
              {(exams ?? []).map((ex) => (
                <label key={ex.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedExamsToPrint.includes(ex.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedExamsToPrint(prev => [...prev, ex.id])
                      } else {
                        setSelectedExamsToPrint(prev => prev.filter(id => id !== ex.id))
                      }
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[var(--color-ink)]">{ex.name}</div>
                    <div className="text-xs text-[var(--color-ink-muted)]">Grade {ex.grade} — {ex.term}</div>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--color-border)]">
              <Button variant="secondary" onClick={() => setExamPrintSelectorOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleExportExams} className="bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1">
                <Printer size={14} /> Configure Templates
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Export Configurations & Preview Modal */}
      {exportModalOpen && (
        <ExportSettingsModal
          onClose={() => setExportModalOpen(false)}
          onConfirm={triggerPDFPrint}
        />
      )}
    </div>
  )
}
