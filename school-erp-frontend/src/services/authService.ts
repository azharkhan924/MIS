import type { AuthUser, Role } from '@/types'
import { apiClient } from '@/services/apiClient'

const TOKEN_KEY = 'mis_access_token'
const REFRESH_KEY = 'mis_refresh_token'
const USER_KEY = 'mis_user'

interface LoginApiResponse {
  accessToken: string
  refreshToken: string
  expiresInMs: number
  user: {
    id: string
    username: string
    fullName: string
    email: string
    role: Role
  }
}

// Same accent per role as the sidebar/stat cards (ROLE_ACCENT) — backend doesn't
// return a color, so we derive one deterministically from the role instead of
// storing UI-only data server-side.
const ROLE_AVATAR_COLOR: Record<Role, string> = {
  ADMIN: '#4F46E5',
  TEACHER: '#059669',
  STUDENT: '#D97706',
  PARENT: '#E11D48',
}

function toAuthUser(apiUser: LoginApiResponse['user']): AuthUser {
  return {
    id: apiUser.id,
    name: apiUser.fullName,
    email: apiUser.email,
    role: apiUser.role,
    avatarColor: ROLE_AVATAR_COLOR[apiUser.role],
  }
}

export async function login(username: string, password: string): Promise<AuthUser> {
  const { data } = await apiClient.post<LoginApiResponse>('/auth/login', { username, password })
  const user = toAuthUser(data.user)
  localStorage.setItem(TOKEN_KEY, data.accessToken)
  localStorage.setItem(REFRESH_KEY, data.refreshToken)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  return user
}

export async function logout() {
  try {
    await apiClient.post('/auth/logout')
  } catch {
    // best-effort — clear local session regardless of whether the server call succeeds
  } finally {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
    localStorage.removeItem(USER_KEY)
  }
}

export function getCurrentUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export function isAuthenticated(): boolean {
  return !!localStorage.getItem(TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY)
}
