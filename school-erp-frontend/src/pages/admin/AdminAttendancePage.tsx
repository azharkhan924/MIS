import { useState } from 'react'
import { SectionAttendanceEditor } from '@/components/attendance/SectionAttendanceEditor'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import { Cpu, RefreshCw, BadgeCheck } from 'lucide-react'

export function AdminAttendancePage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const [activeTab, setActiveTab] = useState<'roster' | 'biometric'>('roster')
  const [syncing, setSyncing] = useState(false)
  const [syncTime, setSyncTime] = useState(new Date().toLocaleTimeString())

  // Mock Biometric & RFID device logs
  const [logs, setLogs] = useState([
    { name: 'Mohammad Alfez', rollNo: 'MIN-1002', deviceName: 'Main Gate RFID-Reader #1', cardUid: 'A8:3C:D2:12', direction: 'IN', time: '08:14 AM' },
    { name: 'Satyam Shinde', rollNo: 'MIN-1004', deviceName: 'Main Gate RFID-Reader #1', cardUid: '7C:9B:F3:A0', direction: 'IN', time: '08:18 AM' },
    { name: 'Mr. Rahul Bhatia', rollNo: 'EMP-T101', deviceName: 'Office Fingerprint Scan #2', cardUid: 'FINGERPRINT_MATCH', direction: 'IN', time: '08:22 AM' },
    { name: 'Alina Mirza', rollNo: 'MIN-1003', deviceName: 'Main Gate RFID-Reader #1', cardUid: 'B5:E8:4A:8D', direction: 'IN', time: '08:29 AM' },
  ])

  function handleForceSync() {
    setSyncing(true)
    setTimeout(() => {
      setSyncing(false)
      setSyncTime(new Date().toLocaleTimeString())
      // Add a mock new log item on sync
      const newLog = {
        name: 'Fatima Sheikh (Parent)',
        rollNo: 'GUARDIAN-G302',
        deviceName: 'Visitor Reception Reader #3',
        cardUid: '1A:8D:C3:9F',
        direction: 'IN',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setLogs([newLog, ...logs])
    }, 1200)
  }

  return (
    <div className="space-y-5 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Attendance & Hardware Sync</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">School-wide view — mark attendance rosters or monitor Biometric &amp; RFID hardware logs.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--color-border)] gap-1">
        <button
          onClick={() => setActiveTab('roster')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'roster'
              ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Class Attendance Rosters
        </button>
        <button
          onClick={() => setActiveTab('biometric')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'biometric'
              ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Biometric &amp; RFID Hardware Sync
        </button>
      </div>

      {activeTab === 'roster' ? (
        <SectionAttendanceEditor accent={accent} />
      ) : (
        <div className="space-y-4">
          {/* Hardware status panel */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="border border-[var(--color-border)] rounded-xl bg-white p-4 flex items-center gap-3.5 shadow-sm">
              <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600">
                <Cpu size={20} className="animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Device Sync Status</h4>
                <p className="text-sm font-bold text-emerald-600 flex items-center gap-1 mt-0.5">
                  <BadgeCheck size={14} /> Active &amp; Connected
                </p>
              </div>
            </div>

            <div className="border border-[var(--color-border)] rounded-xl bg-white p-4 flex items-center gap-3.5 shadow-sm">
              <div className="p-2.5 rounded-lg bg-[#FFF9EF] text-[#C89A2B]">
                <Cpu size={20} />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Total Synced Logs</h4>
                <p className="text-sm font-bold text-[var(--color-ink)] mt-0.5">{logs.length} Punches today</p>
              </div>
            </div>

            <div className="border border-[var(--color-border)] rounded-xl bg-white p-4 flex items-center justify-between shadow-sm">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Last Auto-Sync</h4>
                <p className="text-sm font-bold text-[var(--color-ink)] mt-0.5">{syncTime}</p>
              </div>
              <button
                onClick={handleForceSync}
                disabled={syncing}
                className="bg-[#071D3A] text-white p-2 rounded-lg hover:bg-[#C89A2B] hover:text-[#071D3A] transition disabled:opacity-50"
              >
                <RefreshCw size={15} className={syncing ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Sync log table */}
          <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                  <th className="px-4 py-3 font-medium">User Name</th>
                  <th className="px-4 py-3 font-medium">ID / Roll No</th>
                  <th className="px-4 py-3 font-medium">RFID / Card UID</th>
                  <th className="px-4 py-3 font-medium">Direction</th>
                  <th className="px-4 py-3 font-medium">Device Name</th>
                  <th className="px-4 py-3 font-medium text-right font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, index) => (
                  <tr key={index} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">{log.name}</td>
                    <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)] font-mono">{log.rollNo}</td>
                    <td className="px-4 py-3 text-xs text-slate-400 font-mono">{log.cardUid}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.direction === 'IN' ? 'bg-green-50 text-green-700 border border-green-150' : 'bg-rose-50 text-rose-700 border border-rose-150'
                      }`}>
                        {log.direction}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)]">{log.deviceName}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-[var(--color-ink-muted)] font-bold">{log.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
