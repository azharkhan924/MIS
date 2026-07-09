import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Bus, Phone, MapPin } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as transportService from '@/services/transportService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function TransportPage() {
  const accent = ROLE_ACCENT.ADMIN.accent
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    routeNo: '',
    driverName: '',
    driverPhone: '',
    stops: '',
    status: 'ACTIVE',
  })

  const { data: routes, isLoading } = useQuery({
    queryKey: ['routes'],
    queryFn: transportService.listTransportRoutes,
  })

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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Transport Services</h2>
          <p className="text-sm text-[var(--color-ink-muted)]">Manage school bus routes, drivers, and pickup points.</p>
        </div>
        <Button accent={accent} onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Add Route
        </Button>
      </div>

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
    </div>
  )
}
