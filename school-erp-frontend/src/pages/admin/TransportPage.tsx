import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Bus, Phone, MapPin, Home, UserPlus, Users } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as transportService from '@/services/transportService'
import * as studentService from '@/services/studentService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function TransportPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'transport' | 'hostel'>('transport')

  // Transport state
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    routeNo: '',
    driverName: '',
    driverPhone: '',
    stops: '',
    status: 'ACTIVE',
  })

  // Hostel state
  const [hostelModalOpen, setHostelModalOpen] = useState(false)
  const [hostelForm, setHostelForm] = useState({
    blockName: 'A Block',
    roomNo: '',
    capacity: 4,
    rentPerMonth: 6000,
  })

  const [allotModalOpen, setAllotModalOpen] = useState(false)
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null)
  const [allotStudentId, setAllotStudentId] = useState('')

  // Mock Hostel Rooms data in local state
  const [hostelRooms, setHostelRooms] = useState<any[]>([
    { id: 'h1', blockName: 'A Block (Boys)', roomNo: '101', capacity: 4, rentPerMonth: 5500, residents: ['Mohammad Alfez', 'Satyam Shinde'] },
    { id: 'h2', blockName: 'A Block (Boys)', roomNo: '102', capacity: 2, rentPerMonth: 8000, residents: [] },
    { id: 'h3', blockName: 'B Block (Girls)', roomNo: '201', capacity: 4, rentPerMonth: 5500, residents: ['Alina Mirza'] },
  ])

  // Queries
  const { data: routes, isLoading } = useQuery({
    queryKey: ['routes'],
    queryFn: transportService.listTransportRoutes,
  })

  const { data: students } = useQuery({
    queryKey: ['students-for-hostel'],
    queryFn: () => studentService.listStudents({ pageSize: 100 }),
  })

  // Transport Mutations
  const createMutation = useMutation({
    mutationFn: () => transportService.createTransportRoute(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['routes'] })
      setModalOpen(false)
      setForm({
        routeNo: '',
        driverName: '',
        driverPhone: '',
        stops: '',
        status: 'ACTIVE',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => transportService.deleteTransportRoute(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['routes'] })
    },
  })

  // Hostel Actions
  function handleAddRoom(e: React.FormEvent) {
    e.preventDefault()
    const newRoom = {
      id: 'h_' + Date.now(),
      blockName: hostelForm.blockName,
      roomNo: hostelForm.roomNo,
      capacity: Number(hostelForm.capacity),
      rentPerMonth: Number(hostelForm.rentPerMonth),
      residents: [],
    }
    setHostelRooms([...hostelRooms, newRoom])
    setHostelModalOpen(false)
    setHostelForm({
      blockName: 'A Block',
      roomNo: '',
      capacity: 4,
      rentPerMonth: 6000,
    })
  }

  function handleAllotStudent(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedRoomId || !allotStudentId) return
    const student = (students?.items ?? []).find(s => s.id === allotStudentId)
    if (!student) return

    setHostelRooms(prev => prev.map(room => {
      if (room.id === selectedRoomId) {
        if (room.residents.length >= room.capacity) {
          alert('Room is already at maximum capacity!')
          return room
        }
        if (room.residents.includes(student.name)) {
          alert('Student is already allotted to this room!')
          return room
        }
        return { ...room, residents: [...room.residents, student.name] }
      }
      return room
    }))
    setAllotModalOpen(false)
    setAllotStudentId('')
  }

  function handleRemoveResident(roomId: string, name: string) {
    if (confirm(`Remove resident ${name} from this room?`)) {
      setHostelRooms(prev => prev.map(room => {
        if (room.id === roomId) {
          return { ...room, residents: room.residents.filter((r: string) => r !== name) }
        }
        return room
      }))
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Transport & Hostel Management</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Track bus service routes, driver contacts, hostel blocks, and room allotments.</p>
        </div>
        {activeTab === 'transport' ? (
          <Button accent={accent} onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Add Route
          </Button>
        ) : (
          <Button accent={accent} onClick={() => setHostelModalOpen(true)}>
            <Plus size={16} /> Add Hostel Room
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--color-border)] gap-1">
        <button
          onClick={() => setActiveTab('transport')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'transport'
              ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Bus Transport Routes
        </button>
        <button
          onClick={() => setActiveTab('hostel')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'hostel'
              ? 'border-[var(--color-admin)] text-[var(--color-admin)]'
              : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          Hostel Rooms & Allotment
        </button>
      </div>

      {/* TRANSPORT TAB */}
      {activeTab === 'transport' && (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
            </div>
          ) : !routes || routes.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No transport routes configured" body="Add your first bus route details above." />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                  <th className="px-4 py-3 font-medium">Route ID</th>
                  <th className="px-4 py-3 font-medium">Driver details</th>
                  <th className="px-4 py-3 font-medium">Pickup/Drop Stops</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {routes.map((route) => (
                  <tr key={route.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
                        <Bus size={15} className="text-slate-400" />
                        {route.routeNo}
                      </div>
                    </td>
                    <td className="px-4 py-3 space-y-0.5">
                      <div className="font-semibold text-[var(--color-ink)]">{route.driverName}</div>
                      <div className="flex items-center gap-1 text-xs text-[var(--color-ink-muted)]">
                        <Phone size={12} /> {route.driverPhone}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--color-ink-muted)] max-w-sm truncate">
                      <span className="inline-flex items-center gap-1"><MapPin size={12} /> {route.stops}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={route.status === 'ACTIVE' ? 'success' : 'neutral'}>
                        {route.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="secondary"
                        onClick={() => {
                          if (confirm(`Remove route ${route.routeNo}?`)) {
                            deleteMutation.mutate(route.id)
                          }
                        }}
                        disabled={deleteMutation.isPending}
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
      )}

      {/* HOSTEL TAB */}
      {activeTab === 'hostel' && (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Hostel block & Room</th>
                <th className="px-4 py-3 font-medium">Capacity / Occupancy</th>
                <th className="px-4 py-3 font-medium">Monthly Rent</th>
                <th className="px-4 py-3 font-medium">Allotted Residents</th>
                <th className="px-4 py-3 font-medium text-right">Allotment</th>
              </tr>
            </thead>
            <tbody>
              {hostelRooms.map((room) => (
                <tr key={room.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">
                    <div className="flex items-center gap-2">
                      <Home size={15} className="text-[#C89A2B]" />
                      <div>
                        <div>Room {room.roomNo}</div>
                        <div className="text-[10px] text-[var(--color-ink-muted)] font-medium uppercase tracking-wider">{room.blockName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium">
                    <Badge tone={room.residents.length >= room.capacity ? 'danger' : 'success'}>
                      {room.residents.length} / {room.capacity} Beds
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[var(--color-ink)]">₹{room.rentPerMonth.toLocaleString()}/mo</td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)] max-w-xs">
                    {room.residents.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {room.residents.map((r: string) => (
                          <span
                            key={r}
                            onClick={() => handleRemoveResident(room.id, r)}
                            title="Click to remove resident"
                            className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 cursor-pointer transition"
                          >
                            {r} ×
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="italic text-slate-400">Empty Room</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setSelectedRoomId(room.id)
                        setAllotModalOpen(true)
                      }}
                      disabled={room.residents.length >= room.capacity}
                    >
                      <UserPlus size={13} /> Allot
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE ROUTE MODAL */}
      {modalOpen && (
        <Modal title="Create Bus Route" onClose={() => setModalOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMutation.mutate()
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Route No / Bus Code</label>
                <input
                  required
                  value={form.routeNo}
                  onChange={(e) => setForm((f) => ({ ...f, routeNo: e.target.value }))}
                  placeholder="E.g., Route 4"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Initial Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Driver Name</label>
                <input
                  required
                  value={form.driverName}
                  onChange={(e) => setForm((f) => ({ ...f, driverName: e.target.value }))}
                  placeholder="e.g. Satnam Singh"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Driver Phone</label>
                <input
                  required
                  value={form.driverPhone}
                  onChange={(e) => setForm((f) => ({ ...f, driverPhone: e.target.value }))}
                  placeholder="e.g. +91 9988776655"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Stops Pickup / Drop list</label>
              <input
                required
                value={form.stops}
                onChange={(e) => setForm((f) => ({ ...f, stops: e.target.value }))}
                placeholder="Comma separated stops, e.g. Palasia, Rau, Vijay Nagar"
                className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Adding…' : 'Add Route'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* CREATE HOSTEL ROOM MODAL */}
      {hostelModalOpen && (
        <Modal title="Add Hostel Room" onClose={() => setHostelModalOpen(false)}>
          <form onSubmit={handleAddRoom} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Hostel Block</label>
                <select
                  value={hostelForm.blockName}
                  onChange={(e) => setHostelForm((f) => ({ ...f, blockName: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none"
                >
                  <option value="A Block (Boys)">A Block (Boys)</option>
                  <option value="B Block (Girls)">B Block (Girls)</option>
                  <option value="C Block (Staff)">C Block (Staff)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Room Number</label>
                <input
                  required
                  value={hostelForm.roomNo}
                  onChange={(e) => setHostelForm((f) => ({ ...f, roomNo: e.target.value }))}
                  placeholder="e.g. 103"
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Room Bed Capacity</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={8}
                  value={hostelForm.capacity}
                  onChange={(e) => setHostelForm((f) => ({ ...f, capacity: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Monthly Rent (INR)</label>
                <input
                  type="number"
                  required
                  value={hostelForm.rentPerMonth}
                  onChange={(e) => setHostelForm((f) => ({ ...f, rentPerMonth: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-admin)]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent}>
                Add Room
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ALLOT HOSTEL STUDENT MODAL */}
      {allotModalOpen && (
        <Modal title="Allot Resident to Room" onClose={() => setAllotModalOpen(false)}>
          <form onSubmit={handleAllotStudent} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">Select Student</label>
              <select
                required
                value={allotStudentId}
                onChange={(e) => setAllotStudentId(e.target.value)}
                className="w-full rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2 text-sm outline-none"
              >
                <option value="">-- Choose student --</option>
                {(students?.items ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Grade {s.grade} - {s.section})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" accent={accent} disabled={!allotStudentId}>
                Allot Bed Space
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
