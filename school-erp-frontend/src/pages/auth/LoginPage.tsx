import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, User as UserIcon, AlertCircle, Sparkles } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { homeForRole } from '@/utils/roleConfig'
import { DEMO_ACCOUNTS } from '@/mock/accounts'

const ROLE_CHIP_COLORS: Record<string, string> = {
  ADMIN: '#071D3A',
  TEACHER: '#C89A2B',
  STUDENT: '#0E2E56',
  PARENT: '#9A7620',
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await login(username, password)
      navigate(homeForRole(user.role))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  function fillDemo(u: string, p: string) {
    setUsername(u)
    setPassword(p)
    setError('')
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2 bg-[#FFF9EF]">
      {/* Brand panel (Left Side) */}
      <div className="relative hidden overflow-hidden bg-[#071D3A] lg:flex lg:flex-col lg:justify-between lg:p-12 border-r border-[#C89A2B]/35">
        {/* Glow Effects */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, #C89A2B, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-32 left-0 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #FFF9EF, transparent 70%)' }}
        />

        {/* Floating Particles in background */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#C89A2B_1px,transparent_1px)] [background-size:16px_16px]"></div>

        {/* Top Header Logo */}
        <div className="relative flex items-center gap-3.5">
          <img src="/logo.png" alt="Minha International School" className="h-16 w-16 object-contain" />
          <div className="flex flex-col">
            <span className="font-[var(--font-accent)] text-lg font-bold leading-tight text-[#FFF9EF] tracking-widest uppercase">
              Minha
            </span>
            <span className="text-xs font-semibold tracking-[0.2em] text-[#E4C567] uppercase mt-0.5">
              International School
            </span>
          </div>
        </div>

        {/* Centered Brand Presentation */}
        <div className="relative my-auto max-w-lg mx-auto py-12 text-center flex flex-col items-center">
          <img src="/logo.png" alt="Minha International School Logo" className="h-32 w-32 object-contain mb-5 drop-shadow-xl" />
          <h1 className="font-[var(--font-accent)] text-4xl font-extrabold leading-none text-[#FFF9EF] tracking-[0.15em] uppercase">
            Minha
          </h1>
          <h2 className="text-base font-bold tracking-[0.25em] text-[#E4C567] uppercase mt-3">
            International School
          </h2>
          <div className="h-[2px] w-20 bg-gradient-to-r from-transparent via-[#C89A2B] to-transparent my-6"></div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C89A2B]/15 border border-[#C89A2B]/30 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#E4C567] uppercase mb-4">
            <Sparkles size={11} /> Unified School ERP
          </span>
          <p className="text-lg font-light leading-relaxed text-[#FFF9EF]/90 max-w-md italic">
            "Nurturing Leadership, Integrity & Global Vision"
          </p>
        </div>

        <div className="relative flex gap-6 text-[#FFF9EF]/60 border-t border-[#FFF9EF]/10 pt-6">
          {(['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] as const).map((r) => (
            <div key={r} className="flex items-center gap-2 text-xs font-medium tracking-wide">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: ROLE_CHIP_COLORS[r] }} />
              {r.charAt(0) + r.slice(1).toLowerCase()} Portal
            </div>
          ))}
        </div>
      </div>

      {/* Form panel (Right Side) */}
      <div className="flex items-center justify-center bg-[#FFF9EF] px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile View Logo Header */}
          <div className="mb-8 flex items-center gap-4 lg:hidden">
            <img src="/logo.png" alt="Minha International School" className="h-16 w-16 object-contain" />
            <div className="flex flex-col">
              <span className="font-[var(--font-accent)] text-lg font-bold leading-tight text-[#071D3A] tracking-wider uppercase">
                Minha
              </span>
              <span className="text-xs font-semibold tracking-wider text-[#9A7620] uppercase mt-0.5">
                International School
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#F5ECD8] p-8 shadow-[0_20px_50px_-20px_rgba(7,29,58,0.15)] hover:border-[#C89A2B]/30 transition-all duration-300">
            <h1 className="font-[var(--font-accent)] text-2xl font-semibold text-[#071D3A] tracking-wider uppercase">
              Sign In
            </h1>
            <p className="mt-2 text-sm text-[#5B6472] font-light">
              Access your customized dashboard. Roles are detected automatically.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#071D3A]">Username</label>
                <div className="relative">
                  <UserIcon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9A7620]" />
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. admin"
                    autoComplete="username"
                    className="w-full rounded-lg border border-[#F5ECD8] bg-[#FFF9EF]/20 py-3 pl-10 pr-3 text-sm outline-none transition-all focus:border-[#C89A2B] focus:bg-white focus:ring-2 focus:ring-[#F5ECD8]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#071D3A]">Password</label>
                <div className="relative">
                  <Lock size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9A7620]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-[#F5ECD8] bg-[#FFF9EF]/20 py-3 pl-10 pr-3 text-sm outline-none transition-all focus:border-[#C89A2B] focus:bg-white focus:ring-2 focus:ring-[#F5ECD8]"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-100 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  <AlertCircle size={14} className="flex-shrink-0" /> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-3 flex w-full items-center justify-center rounded-lg bg-[#071D3A] py-3 text-sm font-semibold tracking-wider text-[#FFF9EF] uppercase transition-all duration-300 hover:bg-[#C89A2B] hover:text-[#071D3A] hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 disabled:pointer-events-none"
              >
                {submitting ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <div className="mt-8 rounded-xl border border-[#F5ECD8] bg-[#FFF9EF]/10 p-5">
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#9A7620]">
                Demo Quick Connect
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.role}
                    onClick={() => fillDemo(acc.username, acc.password)}
                    className="flex items-center gap-2.5 rounded-lg border border-[#F5ECD8] bg-white px-3 py-2.5 text-left text-xs font-semibold text-[#071D3A] hover:bg-[#FFF9EF]/30 hover:border-[#C89A2B] transition-all"
                  >
                    <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: ROLE_CHIP_COLORS[acc.role] }} />
                    {acc.role.charAt(0) + acc.role.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
