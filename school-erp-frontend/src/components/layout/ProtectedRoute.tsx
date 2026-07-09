import { Navigate } from 'react-router-dom'
import type { Role } from '@/types'
import { useAuth } from '@/hooks/useAuth'
import { homeForRole } from '@/utils/roleConfig'

export function ProtectedRoute({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-admin)] border-t-transparent" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role)) return <Navigate to={homeForRole(user.role)} replace />

  return <>{children}</>
}
