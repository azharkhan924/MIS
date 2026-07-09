import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CreditCard, CheckCircle2, Wallet, Lock } from 'lucide-react'
import { Button, Badge, EmptyState } from '@/components/ui/Primitives'
import { Modal } from '@/components/ui/Modal'
import * as studentService from '@/services/studentService'
import * as feeService from '@/services/feeService'
import { ROLE_ACCENT } from '@/utils/roleConfig'

export function ParentFeesPage() {
  const accent = ROLE_ACCENT.PARENT.accent
  const queryClient = useQueryClient()
  const [childId, setChildId] = useState('')
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbank'>('card')

  // Payment form states
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [upiId, setUpiId] = useState('')

  const { data: children } = useQuery({ queryKey: ['my-children'], queryFn: studentService.getMyChildren })
  const activeChildId = childId || children?.[0]?.id || ''

  const { data: invoices, isLoading } = useQuery({
    queryKey: ['child-fees', activeChildId],
    queryFn: () => feeService.listFeesForStudent(activeChildId),
    enabled: !!activeChildId,
  })

  const payMutation = useMutation({
    mutationFn: (invoiceId: string) => feeService.payInvoice(invoiceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['child-fees', activeChildId] })
      setCheckoutOpen(false)
      setSelectedInvoice(null)
      alert('Payment Completed Successfully! Reference ID: TXN-' + Math.random().toString(36).substring(3, 9).toUpperCase())
    },
  })

  if (children && children.length === 0) {
    return <EmptyState title="No linked children found" body="Contact the school office to link your account to your child's record." />
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">Fees</h2>
        <p className="text-sm text-[var(--color-ink-muted)]">View outstanding fee invoices and pay securely via payment gateway.</p>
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
                  <td className="px-4 py-3 text-right text-[var(--color-ink)] font-semibold">₹{inv.amount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{inv.dueDate}</td>
                  <td className="px-4 py-3 text-right">
                    {inv.status === 'PAID' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <CheckCircle2 size={14} /> Paid
                      </span>
                    ) : (
                      <Button
                        accent={accent}
                        onClick={() => {
                          setSelectedInvoice(inv)
                          setCheckoutOpen(true)
                        }}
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

      {/* SIMULATED PAYMENT GATEWAY CHECKOUT MODAL */}
      {checkoutOpen && selectedInvoice && (
        <Modal title="Secure Payment Gateway" onClose={() => setCheckoutOpen(false)}>
          <div className="space-y-4 font-sans text-[var(--color-ink)]">
            {/* Invoice Summary */}
            <div className="bg-[#FFF9EF] border border-[#C89A2B]/35 rounded-xl p-4 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-xs text-[#071D3A] uppercase tracking-wider">{selectedInvoice.feeType}</h4>
                <p className="text-[10px] text-[var(--color-ink-muted)]">{selectedInvoice.term} • Due: {selectedInvoice.dueDate}</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-[#071D3A]">₹{selectedInvoice.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-2 border-b pb-3">
              {[
                { id: 'card', label: 'Credit/Debit Card' },
                { id: 'upi', label: 'UPI / QR Code' },
                { id: 'netbank', label: 'Net Banking' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id as any)}
                  className={`rounded-lg py-2 text-center text-xs font-semibold border transition ${
                    paymentMethod === m.id
                      ? 'border-[#071D3A] bg-[#071D3A] text-[#FFF9EF]'
                      : 'border-[var(--color-border)] text-[var(--color-ink-muted)] hover:bg-slate-50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Payment Input Fields */}
            {paymentMethod === 'card' && (
              <div className="space-y-3.5 pt-1">
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Card Number</label>
                  <input
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4111 2222 3333 4444"
                    className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[#071D3A]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Expiry Date</label>
                    <input
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[#071D3A]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">CVV / CVV2</label>
                    <input
                      type="password"
                      required
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="•••"
                      maxLength={3}
                      className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[#071D3A]"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div className="space-y-4 pt-1 text-center flex flex-col items-center">
                <div className="border border-dashed border-[#C89A2B]/40 rounded-xl bg-slate-50 p-4 w-36 h-36 flex items-center justify-center">
                  {/* Mock QR Code */}
                  <div className="flex flex-col items-center">
                    <span className="text-xl">🔲</span>
                    <span className="text-[9px] text-[var(--color-ink-muted)] font-mono mt-1">Scan to Pay via UPI</span>
                  </div>
                </div>
                <div className="w-full text-left">
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Or enter UPI ID</label>
                  <input
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. mobile@upi"
                    className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[#071D3A]"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'netbank' && (
              <div className="space-y-3 pt-1">
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">Choose Popular Bank</label>
                <select className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm outline-none">
                  <option value="sbi">State Bank of India</option>
                  <option value="hdfc">HDFC Bank</option>
                  <option value="icici">ICICI Bank</option>
                  <option value="axis">Axis Bank</option>
                </select>
              </div>
            )}

            {/* Complete checkout */}
            <div className="flex flex-col gap-2 pt-3">
              <Button
                accent="#071D3A"
                onClick={() => payMutation.mutate(selectedInvoice.id)}
                disabled={payMutation.isPending}
                className="w-full justify-center py-3.5 uppercase font-bold tracking-widest text-[#FFF9EF] flex items-center gap-1.5"
              >
                <Lock size={14} /> Complete Secure Payment (₹{selectedInvoice.amount.toLocaleString()})
              </Button>
              <p className="text-[10px] text-[var(--color-ink-muted)] text-center flex items-center justify-center gap-1">
                🔒 256-bit SSL encrypted. Payment gateway is simulated for testing.
              </p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
