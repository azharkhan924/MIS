import type { Student } from '@/types'
import { apiClient } from '@/services/apiClient'

export interface StudentQuery {
  search?: string
  grade?: string
  section?: string
  status?: string
  page?: number
  pageSize?: number
}

export interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

const AVATAR_COLORS = ['#4F46E5', '#059669', '#D97706', '#E11D48', '#2563EB', '#7C3AED']

// Backend doesn't store a decorative avatar tint — derive one deterministically
// from the student id so the same student always gets the same color.
function colorForId(id: string): string {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

// API returns fields matching our Student type 1:1 except `photoColor`, which is UI-only.
type ApiStudent = Omit<Student, 'photoColor'>

function withPhotoColor(s: ApiStudent): Student {
  return { ...s, photoColor: colorForId(s.id) }
}

export async function listStudents(query: StudentQuery = {}): Promise<PagedResult<Student>> {
  const { data } = await apiClient.get<PagedResult<ApiStudent>>('/students', { params: query })
  return { ...data, items: data.items.map(withPhotoColor) }
}

export async function getStudent(id: string): Promise<Student | undefined> {
  const { data } = await apiClient.get<ApiStudent>(`/students/${id}`)
  return withPhotoColor(data)
}

export async function createStudent(
  input: Omit<Student, 'id' | 'attendancePct' | 'photoColor' | 'joinedOn'>
): Promise<Student> {
  const { data } = await apiClient.post<ApiStudent>('/students', input)
  return withPhotoColor(data)
}

export async function updateStudent(id: string, input: Partial<Student>): Promise<Student> {
  // Backend expects a full StudentRequest — fetch current values and merge.
  const current = await getStudent(id)
  if (!current) throw new Error('Student not found')
  const merged = { ...current, ...input }
  const { data } = await apiClient.put<ApiStudent>(`/students/${id}`, {
    name: merged.name,
    admissionNo: merged.admissionNo,
    grade: merged.grade,
    section: merged.section,
    gender: merged.gender,
    dob: merged.dob,
    guardianName: merged.guardianName,
    guardianPhone: merged.guardianPhone,
    email: merged.email,
    address: merged.address,
    status: merged.status,
  })
  return withPhotoColor(data)
}

export async function deleteStudent(id: string): Promise<void> {
  await apiClient.delete(`/students/${id}`)
}

export async function studentStats() {
  // No dedicated stats endpoint yet — pull a large page and aggregate client-side.
  // Fine at current scale; swap for a real /students/stats endpoint if the roster grows large.
  const { data } = await apiClient.get<PagedResult<ApiStudent>>('/students', { params: { pageSize: 100 } })
  const all = data.items
  const active = all.filter((s) => s.status === 'ACTIVE').length
  const avgAttendance = all.length ? Math.round(all.reduce((sum, s) => sum + s.attendancePct, 0) / all.length) : 0
  const lowAttendance = all.filter((s) => s.attendancePct < 75).length
  return { total: data.total, active, avgAttendance, lowAttendance }
}

export async function getMyProfile(): Promise<Student> {
  const { data } = await apiClient.get<ApiStudent>('/students/me')
  return withPhotoColor(data)
}

export async function getMyChildren(): Promise<Student[]> {
  const { data } = await apiClient.get<ApiStudent[]>('/students/me/children')
  return data.map(withPhotoColor)
}
