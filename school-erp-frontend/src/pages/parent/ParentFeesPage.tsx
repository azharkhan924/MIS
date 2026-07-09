import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CreditCard, CheckCircle2 } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import * as studentService from '@/services/studentService'
import * as feeService from '@/services/feeService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function ParentFeesPage() {
  const accent = ROLE_ACCENT.PARENT.accent
  const queryClient = useQueryClient()
  const [childId, setChildId] = useState('')

  const { data: children } = useQuery({ queryKey: ['my-children'], queryFn: studentService.getMyChildren })
  const activeChildId = childId || children?.[0]?.id || ''

  const { data: invoices, isLoading } = useQuery({
    queryKey: ['child-fees', activeChildId],
    queryFn: () => feeService.listFeesForStudent(activeChildId),
    enabled: !!activeChildId,
  })

  const payMutation = useMutation({
    mutationFn: (invoiceId: string) => feeService.payInvoice(invoiceId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['child-fees', activeChildId] }),
  })

  if (children && children.length === 0) {
    return <EmptyState title="No linked children found" body="Contact the school office to link your account to your child's record." />
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Fees</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">View and pay outstanding fee invoices.</p>
      </div>

      {children && children.length > 1 && (
        <select
          value={activeChildId}
          onChange={(e) => setChildId(e.target.value)}
          className="rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none"
        >
          {children.map((c) => <option key={c.id} value={c.id}>{c.name} — Grade {c.grade} - {c.section}</option>)}
        </select>
      )}

      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-parent)] border-t-transparent" />
          </div>
        ) : !invoices || invoices.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No invoices yet" body="Fee invoices will show up here once the school issues them." />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">
                <th className="px-4 py-3 font-medium">Fee Type</th>
                <th className="px-4 py-3 font-medium">Term</th>
                <th className="px-4 py-3 font-medium text-right">Amount</th>
                <th className="px-4 py-3 font-medium">Due Date</th>
                <th className="px-4 py-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-[var(--color-ink)]">{inv.feeType}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{inv.term}</td>
                  <td className="px-4 py-3 text-right text-[var(--color-ink)]">₹{inv.amount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{inv.dueDate}</td>
                  <td className="px-4 py-3 text-right">
                    {inv.status === 'PAID' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <CheckCircle2 size={14} /> Paid
                      </span>
                    ) : (
                      <Button
                        accent={accent}
                        onClick={() => payMutation.mutate(inv.id)}
                        disabled={payMutation.isPending}
                      >
                        <CreditCard size={14} /> Pay Now
                      </Button>
                    )}
                    {inv.status === 'PENDING' && inv.overdue && (
                      <div className="mt-1"><Badge tone="danger">Overdue</Badge></div>
                    )}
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
