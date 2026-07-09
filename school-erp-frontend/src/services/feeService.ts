import type { FeeInvoice } from '@/types'
import { apiClient } from '@/services/apiClient'

export async function listAllFees(): Promise<FeeInvoice[]> {
  const { data } = await apiClient.get<FeeInvoice[]>('/fees')
  return data
}

export async function listFeesForStudent(studentId: string): Promise<FeeInvoice[]> {
  const { data } = await apiClient.get<FeeInvoice[]>(`/fees/student/${studentId}`)
  return data
}

export async function createInvoices(input: { studentIds: string[]; term: string; feeType: string; amount: number; dueDate: string }): Promise<FeeInvoice[]> {
  const { data } = await apiClient.post<FeeInvoice[]>('/fees', input)
  return data
}

export async function payInvoice(invoiceId: string): Promise<FeeInvoice> {
  const { data } = await apiClient.post<FeeInvoice>(`/fees/${invoiceId}/pay`)
  return data
}
