'use client'

import { useState } from 'react'
import { api } from '@/lib/api/client'
import { useAuth } from '@/store/auth'
import { useRouter } from '@/store/router'
import { GlassPanel } from '@/components/premium/GlassPanel'
import { MagneticButton } from '@/components/premium/Magnetic'
import { TextReveal, RevealOnScroll } from '@/components/premium/TextReveal'
import { toast } from 'sonner'
import { Loader2, LogIn, ArrowRight } from 'lucide-react'

export function LoginView() {
  const { setUser } = useAuth()
  const { navigate } = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await api.login({ email: email.trim(), password })
      setUser(res.user)
      toast.success(`Welcome back, ${res.user.name}`)
      navigate({ name: 'home' })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  const demo = (em: string, pw: string) => {
    setEmail(em)
    setPassword(pw)
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <RevealOnScroll>
          <div className="text-center mb-10">
            <div className="inline-flex w-14 h-14 rounded-2xl glass-panel items-center justify-center mb-6">
              <LogIn className="w-6 h-6 text-[#6ee7b7]" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-[#e8e6e1] mb-3">
              <TextReveal text="Welcome back" stagger={30} />
            </h1>
            <p className="text-[#8a8884] text-sm">Sign in to continue your journey</p>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={100}>
          <GlassPanel className="p-8">
            <form onSubmit={submit} className="space-y-5">
              <div>
                <label className="premium-label">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="premium-input"
                  required
                />
              </div>
              <div>
                <label className="premium-label">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="premium-input"
                  required
                />
              </div>
              <MagneticButton type="submit" variant="accent" className="w-full !py-3" disabled={busy}>
                {busy ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
                ) : (
                  <>Sign In <ArrowRight className="w-4 h-4" /></>
                )}
              </MagneticButton>
            </form>
          </GlassPanel>
        </RevealOnScroll>

        {/* Demo accounts */}
        <RevealOnScroll delay={200}>
          <div className="mt-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[0.6rem] tracking-[0.15em] uppercase text-[#8a8884]">Demo accounts</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>
            <div className="space-y-2">
              <DemoRow label="Admin" email="admin@blogspace.io" pw="admin123" onClick={() => demo('admin@blogspace.io', 'admin123')} />
              <DemoRow label="Author" email="ada@blogspace.io" pw="author123" onClick={() => demo('ada@blogspace.io', 'author123')} />
              <DemoRow label="Reader" email="reader@blogspace.io" pw="reader123" onClick={() => demo('reader@blogspace.io', 'reader123')} />
            </div>
          </div>
        </RevealOnScroll>

        <div className="text-center mt-8">
          <p className="text-[#8a8884] text-sm mb-2">No account yet?</p>
          <MagneticButton variant="ghost" onClick={() => navigate({ name: 'register' })}>
            Create account
          </MagneticButton>
        </div>
      </div>
    </div>
  )
}

function DemoRow({ label, email, pw, onClick }: { label: string; email: string; pw: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between gap-2 p-3 rounded-xl border border-white/[0.06] hover:border-white/15 hover:bg-white/[0.03] transition-all text-left group"
    >
      <div className="flex items-center gap-3">
        <span className="tag-premium">{label}</span>
        <span className="text-[#8a8884] text-xs">{email}</span>
      </div>
      <span className="text-[#5a5854] text-xs group-hover:text-[#8a8884] transition-colors">{pw}</span>
    </button>
  )
}
