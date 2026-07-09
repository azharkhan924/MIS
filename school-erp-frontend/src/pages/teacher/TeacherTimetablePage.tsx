import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CalendarDays, Clock, MapPin, CalendarRange, Video, Mic, MicOff, VideoOff, Send } from 'lucide-react'
import { EmptyState, Button } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as sectionService from '@/services/sectionService'
import * as timetableService from '@/services/timetableService'
import * as examService from '@/services/examService'
import * as examTimetableService from '@/services/examTimetableService'
import type { Exam } from '@/types'

export function TeacherTimetablePage() {
  const [activeTab, setActiveTab] = useState<'daily' | 'exams'>('daily')

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">School Timetables</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Select class sections or examinations to inspect weekly timetables and host virtual classrooms.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--color-border)]">
        <button
          onClick={() => setActiveTab('daily')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'daily'
              ? 'border-[var(--color-teacher)] text-[var(--color-teacher)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Daily Class Schedule
        </button>
        <button
          onClick={() => setActiveTab('exams')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'exams'
              ? 'border-[var(--color-teacher)] text-[var(--color-teacher)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Exam Schedule
        </button>
      </div>

      {activeTab === 'daily' ? (
        <DailyTimetableContent />
      ) : (
        <ExamTimetableContent />
      )}
    </div>
  )
}

function DailyTimetableContent() {
  const [sectionId, setSectionId] = useState('')
  const [liveClassOpen, setLiveClassOpen] = useState(false)
  const [activeClassSubject, setActiveClassSubject] = useState('')
  const [videoActive, setVideoActive] = useState(true)
  const [micActive, setMicActive] = useState(true)
  const [chatMessage, setChatMessage] = useState('')
  const [chats, setChats] = useState<string[]>([
    'Teacher: Assalamu Alaikum students, welcome to today\'s session.',
    'Mohammad Alfez: Walaikum Assalam, sir. I have opened the lecture slides.',
  ])

  const { data: sections } = useQuery({
    queryKey: ['sections-for-timetable'],
    queryFn: sectionService.listSections,
  })

  const activeSectionId = sectionId || sections?.[0]?.id || ''

  const { data: schedule, isLoading } = useQuery({
    queryKey: ['timetable', activeSectionId],
    queryFn: () => timetableService.getTimetableBySection(activeSectionId),
    enabled: !!activeSectionId,
  })

  // Set first section initially
  if (!sectionId && sections?.length) {
    setSectionId(sections[0].id)
  }

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

  const allTimeSlots = Array.from(new Set(
    ((schedule ?? []) as any[]).map((e) => e.time)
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

  function sendChat(e: React.FormEvent) {
    e.preventDefault()
    if (!chatMessage.trim()) return
    setChats([...chats, `Teacher: ${chatMessage.trim()}`])
    setChatMessage('')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
        <label className="text-sm font-medium text-[var(--color-ink-muted)]">Select Section:</label>
        <select
          value={activeSectionId}
          onChange={(e) => setSectionId(e.target.value)}
          className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none"
        >
          {(sections ?? []).map((s) => (
            <option key={s.id} value={s.id}>Grade {s.grade} - {s.section}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading && (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-teacher)] border-t-transparent" />
          </div>
        )}

        {!isLoading && (!schedule || schedule.length === 0) ? (
          <div className="p-6">
            <EmptyState title="No classes scheduled yet" body="No classes are currently scheduled for this section." />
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
                    const entry = schedule?.find(
                      (e) => e.dayOfWeek.toLowerCase() === day.toLowerCase() && e.time === timeSlot
                    )

                    return (
                      <td key={day} className="px-3 py-3 border-r border-[var(--color-border)] last:border-r-0">
                        {entry ? (
                          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 shadow-sm">
                            <div className="font-semibold text-xs text-[var(--color-ink)]">{entry.subject}</div>
                            <div className="flex items-center gap-1 text-[10px] text-[var(--color-ink-muted)]">
                              <Clock size={10} /> {entry.time}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-[var(--color-ink-muted)] mb-1">
                              <MapPin size={10} /> {entry.room}
                            </div>
                            {/* Live video streaming broadcaster trigger */}
                            <button
                              onClick={() => {
                                setActiveClassSubject(entry.subject)
                                setLiveClassOpen(true)
                              }}
                              className="w-full mt-1.5 inline-flex items-center justify-center gap-1 py-1 rounded bg-[#9A7620] text-[10px] font-bold text-white uppercase tracking-wider hover:bg-[#C89A2B] hover:text-[#071D3A] transition"
                            >
                              <Video size={10} /> Start Live Stream
                            </button>
                          </div>
                        ) : (
                          <div className="text-xs text-[var(--color-ink-faint)] italic text-center py-2">—</div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* LIVE VIRTUAL CLASSROOM MODAL */}
      {liveClassOpen && (
        <Modal title={`Live Broadcast: ${activeClassSubject}`} onClose={() => setLiveClassOpen(false)}>
          <div className="grid lg:grid-cols-3 gap-4 font-sans text-[var(--color-ink)] h-[420px]">
            {/* Left Stream Screen */}
            <div className="lg:col-span-2 rounded-xl bg-slate-950 border border-slate-800 relative flex flex-col justify-between overflow-hidden shadow-inner p-3 text-white">
              {/* Top Row: subject and timer */}
              <div className="flex justify-between items-center z-10">
                <span className="bg-[#9A7620]/90 border border-[#C89A2B] text-[8px] font-bold px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 animate-pulse">
                  ● BROADCASTING LIVE
                </span>
                <span className="text-[10px] font-mono text-slate-300">Duration: 14:20</span>
              </div>

              {/* Centered Board slides */}
              <div className="my-auto text-center flex flex-col items-center py-6">
                <div className="border border-dashed border-[#C89A2B]/40 rounded-xl bg-slate-900 px-6 py-8 max-w-sm">
                  <h4 className="font-[var(--font-accent)] text-sm font-bold text-[#E4C567] tracking-wider uppercase mb-1">
                    Lesson Board Slides
                  </h4>
                  <p className="text-xs text-slate-300 italic">"Chapter 4: Principles of Science &amp; Global Integrity"</p>
                  <div className="h-px bg-slate-800 my-4"></div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Host controls active: You can share slides, write on whiteboard, or view questions asked by students.
                  </p>
                </div>
              </div>

              {/* Bottom Stream controls */}
              <div className="flex justify-between items-center bg-slate-900/80 backdrop-blur border border-slate-800 rounded-lg px-3 py-2 z-10">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMicActive(!micActive)}
                    className={`p-2 rounded-full transition ${
                      micActive ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {micActive ? <Mic size={14} /> : <MicOff size={14} />}
                  </button>
                  <button
                    onClick={() => setVideoActive(!videoActive)}
                    className={`p-2 rounded-full transition ${
                      videoActive ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {videoActive ? <Video size={14} /> : <VideoOff size={14} />}
                  </button>
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  Broadcasting camera: ON
                </div>
              </div>
            </div>

            {/* Right Chat Box */}
            <div className="border border-[var(--color-border)] rounded-xl flex flex-col justify-between overflow-hidden bg-slate-50">
              <div className="bg-[#071D3A] text-white p-3 border-b text-[10px] font-bold uppercase tracking-wider">
                Classroom Live Chat
              </div>
              {/* Message Log */}
              <div className="flex-1 p-3 overflow-y-auto space-y-2 text-[10px] font-mono scrollbar-thin">
                {chats.map((msg, index) => (
                  <div key={index} className="bg-white border rounded-lg p-2 leading-relaxed shadow-sm">
                    {msg}
                  </div>
                ))}
              </div>
              {/* Chat Input */}
              <form onSubmit={sendChat} className="border-t p-2 flex gap-1 bg-white">
                <input
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Broadcast message..."
                  className="flex-1 rounded border px-2 py-1.5 text-xs outline-none focus:border-[#071D3A]"
                />
                <button type="submit" className="bg-[#071D3A] text-white px-2.5 rounded hover:bg-[#C89A2B] hover:text-[#071D3A] transition">
                  <Send size={12} />
                </button>
              </form>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function ExamTimetableContent() {
  const [examId, setExamId] = useState('')

  const { data: exams } = useQuery<Exam[], Error>({
    queryKey: ['published-exams-list-teacher'],
    queryFn: () => examService.listExams(),
  })

  const publishedExams = exams?.filter((e) => e.published) || []
  const activeExamId = examId || publishedExams?.[0]?.id || ''

  const { data: schedule, isLoading } = useQuery({
    queryKey: ['exam-timetable-teacher', activeExamId],
    queryFn: () => examTimetableService.getExamTimetable(activeExamId),
    enabled: !!activeExamId,
  })

  useEffect(() => {
    if (publishedExams.length > 0 && !examId) {
      setExamId(publishedExams[0].id)
    }
  }, [publishedExams, examId])

  if (publishedExams.length === 0) {
    return <EmptyState title="No exams scheduled" body="School exams are currently not published." />
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-card)]">
        <label className="text-sm font-medium text-[var(--color-ink-muted)]">Select Exam:</label>
        <select
          value={activeExamId}
          onChange={(e) => setExamId(e.target.value)}
          className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none"
        >
          {publishedExams.map((ex) => (
            <option key={ex.id} value={ex.id}>{ex.name} ({ex.term})</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
          </div>
        ) : !schedule || schedule.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Schedule not published" body="Exam schedules will show up here once generated by the admin." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Subject</th>
                <th className="px-4 py-3 font-medium">Time / Slot</th>
                <th className="px-4 py-3 font-medium">Room / Hall</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((entry) => (
                <tr key={entry.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarRange size={14} className="text-slate-400" />
                      {entry.examDate}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{entry.subject}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)] font-mono text-xs">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} />
                      {entry.time}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} />
                      {entry.room}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
