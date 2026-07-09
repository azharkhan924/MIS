import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { useAuth } from '@/hooks/useAuth'
import { NAV_BY_ROLE } from '@/utils/roleConfig'
import { motion } from 'framer-motion'

export function DashboardLayout() {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return null

  const items = NAV_BY_ROLE[user.role]
  const active = items.find((i) => i.path === location.pathname)
  const title = active?.label ?? 'Dashboard'

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Sidebar role={user.role} />
      <div className="lg:pl-64">
        <Topbar title={title} />
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="px-4 py-6 lg:px-8"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  )
}
