import type { AuthUser } from '@/types'

export interface DemoAccount extends AuthUser {
  username: string
  password: string
}

// Used only for the login page's quick-fill demo buttons. Real authentication happens
// against the backend — these must match the accounts seeded by DataSeeder there.
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'u-admin-1',
    username: 'admin',
    password: 'admin123',
    name: 'Gulnaz Baig',
    email: 'gulnaz.baig@minhaschool.edu',
    role: 'ADMIN',
    avatarColor: '#4F46E5',
  },
  {
    id: 'u-teacher-1',
    username: 'teacher',
    password: 'teacher123',
    name: 'Rahul Bhatia',
    email: 'r.bhatia@minhaschool.edu',
    role: 'TEACHER',
    avatarColor: '#059669',
    classLabel: 'Grade 9 - B (Class Teacher)',
  },
  {
    id: 'u-student-1',
    username: 'student',
    password: 'student123',
    name: 'Ahmed Khan',
    email: 'ahmed.khan@minhaschool.edu',
    role: 'STUDENT',
    avatarColor: '#D97706',
    classLabel: 'Grade 9 - B | Roll No. 14',
  },
  {
    id: 'u-parent-1',
    username: 'parent',
    password: 'parent123',
    name: 'Imran Khan',
    email: 'imran.khan@gmail.com',
    role: 'PARENT',
    avatarColor: '#E11D48',
    classLabel: "Parent of Ahmed Khan, Grade 9 - B",
  },
]
