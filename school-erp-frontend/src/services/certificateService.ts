import { apiClient } from '@/services/apiClient'

export interface CertificateItem {
  id: string
  studentId: string
  studentName: string
  title: string
  issueDate: string
  description: string
}

export async function listCertificatesForStudent(studentId: string): Promise<CertificateItem[]> {
  const { data } = await apiClient.get<CertificateItem[]>(`/certificates/student/${studentId}`)
  return data
}

export async function issueCertificate(input: { studentId: string; title: string; issueDate: string; description?: string }): Promise<CertificateItem> {
  const { data } = await apiClient.post<CertificateItem>('/certificates', input)
  return data
}

export async function revokeCertificate(id: string): Promise<void> {
  await apiClient.delete(`/certificates/${id}`)
}
