export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
  avatarColor: string
  classLabel?: string // e.g. "Grade 9 - B" for student/teacher context
}

export interface StatCard {
  label: string
  value: string
  delta?: string
  trend?: 'up' | 'down' | 'flat'
  icon?: string
}

export type StudentStatus = 'ACTIVE' | 'INACTIVE' | 'ALUMNI'

export interface Student {
  id: string
  admissionNo: string
  name: string
  grade: string
  section: string
  gender: 'Male' | 'Female' | 'Other'
  dob: string
  guardianName: string
  guardianPhone: string
  email: string
  address: string
  attendancePct: number
  status: StudentStatus
  photoColor: string
  joinedOn: string
}

export interface AttendanceTrendPoint {
  label: string
  present: number
  absent: number
}

export type AttendanceMarkStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'UNMARKED'

export interface SectionInfo {
  id: string
  grade: string
  section: string
  classTeacherId?: string | null
  classTeacherName?: string | null
}

export interface AttendanceRosterEntry {
  studentId: string
  studentName: string
  admissionNo: string
  date: string
  status: AttendanceMarkStatus
  remarks: string | null
}

export interface SectionAttendance {
  sectionId: string
  grade: string
  section: string
  date: string
  records: AttendanceRosterEntry[]
}

export interface StudentAttendanceSummary {
  studentId: string
  attendancePct: number
  presentDays: number
  absentDays: number
  lateDays: number
  totalDays: number
  records: AttendanceRosterEntry[]
}

export interface NoticeItem {
  id: string
  title: string
  body: string
  category: 'General' | 'Exam' | 'Fee' | 'Event' | 'Holiday'
  postedOn: string
  audience: Role[]
}

export interface HomeworkItem {
  id: string
  subject: string
  title: string
  dueDate: string
  status: 'Pending' | 'Submitted' | 'Graded'
  grade?: string
}

export interface MarkRow {
  subject: string
  marksObtained: number
  maxMarks: number
  grade: string
}

export interface Subject {
  id: string
  name: string
  code: string
}

export interface Exam {
  id: string
  name: string
  term: string
  grade: string
  examDate: string
  published: boolean
}

export interface RosterEntry {
  studentId: string
  studentName: string
  admissionNo: string
  marksObtained: number | null
  maxMarks: number | null
}

export interface SubjectRoster {
  examId: string
  subjectId: string
  subjectName: string
  entries: RosterEntry[]
}

export interface SubjectMark {
  subjectId: string
  subjectName: string
  marksObtained: number
  maxMarks: number
  percentage: number
  grade: string
}

export interface ReportCard {
  studentId: string
  studentName: string
  examId: string
  examName: string
  term: string
  subjects: SubjectMark[]
  totalObtained: number
  totalMax: number
  overallPercentage: number
  overallGrade: string
  rankInSection: number | null
  sectionSize: number | null
}

export interface FeeInvoice {
  id: string
  studentId: string
  studentName: string
  term: string
  feeType: string
  amount: number
  dueDate: string
  status: 'PENDING' | 'PAID'
  overdue: boolean
  paidOn: string | null
}

export interface ComplaintItem {
  id: string
  category: string
  subject: string
  description: string
  status: 'OPEN' | 'ASSIGNED' | 'RESOLVED' | 'CLOSED'
  resolutionNotes: string | null
  raisedByName: string
  raisedByRole: string
  createdAt: string
}
