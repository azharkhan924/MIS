import { useState } from 'react'
import { Bell, Search, ChevronDown, LogOut, User } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { ROLE_ACCENT } from '@/utils/roleConfig'
import { useNavigate } from 'react-router-dom'

export function Topbar({ title }: { title: string }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  if (!user) return null
  const { accent } = ROLE_ACCENT[user.role]

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-white/80 px-4 backdrop-blur lg:px-8">
      <div>
        <h1 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-faint)]" />
          <input
            placeholder="Search..."
            className="w-64 rounded-lg border border-[var(--color-border)] bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--color-border-strong)] focus:bg-white"
          />
        </div>

        <button className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-slate-100">
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-2 hover:bg-slate-100"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-sm font-medium leading-tight text-[var(--color-ink)]">{user.name}</span>
              <span className="block text-xs leading-tight" style={{ color: accent }}>{user.role}</span>
            </span>
            <ChevronDown size={14} className="text-[var(--color-ink-faint)]" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border border-[var(--color-border)] bg-white py-1 shadow-[var(--shadow-pop)]">
              <button className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[var(--color-ink)] hover:bg-slate-50">
                <User size={15} /> My Profile
              </button>
              <button
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
