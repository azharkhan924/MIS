import { NavLink } from 'react-router-dom'
import type { Role } from '@/types'
import { NAV_BY_ROLE, ROLE_ACCENT } from '@/utils/roleConfig'

export function Sidebar({ role }: { role: Role }) {
  const items = NAV_BY_ROLE[role]
  const { accent, label } = ROLE_ACCENT[role]

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#04122A] lg:flex border-r border-[#C89A2B]/20">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-[#C89A2B]/10">
        <img src="/logo.png" alt="Minha International School" className="h-12 w-12 object-contain" />
        <div className="flex flex-col">
          <p className="font-[var(--font-accent)] text-sm font-bold leading-tight text-[#FFF9EF] tracking-wider uppercase">
            Minha
          </p>
          <p className="text-[10px] font-semibold tracking-wide text-[#E4C567] uppercase mt-0.5">
            International School
          </p>
          <p className="text-[8px] font-medium tracking-widest text-slate-400 uppercase mt-0.5">{label}</p>
        </div>
      </div>

      <nav className="mt-4 flex-1 overflow-y-auto px-3 pb-6">
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === `/${role.toLowerCase()}`}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#071D3A]'
                      : 'text-[#FFF9EF]/60 hover:bg-[#FFF9EF]/5 hover:text-[#FFF9EF]'
                  }`
                }
                style={({ isActive }) => (isActive ? { backgroundColor: '#C89A2B', fontWeight: '600' } : {})}
              >
                <item.icon size={17} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-[#C89A2B]/15 px-5 py-4 bg-[#030e20]">
        <p className="text-[10px] leading-relaxed text-[#FFF9EF]/40 font-light tracking-wide">
          Smart School Management<br />
          <span className="text-[#C89A2B]/70 font-medium">Powered by AI</span>
        </p>
      </div>
    </aside>
  )
}
