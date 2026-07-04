'use client'

import { useState } from 'react'
import { api } from '@/lib/api/client'
import { useAuth } from '@/store/auth'
import { useRouter } from '@/store/router'
import { GlassPanel } from '@/components/premium/GlassPanel'
import { MagneticButton } from '@/components/premium/Magnetic'
import { TextReveal, RevealOnScroll } from '@/components/premium/TextReveal'
import { toast } from 'sonner'
import { Loader2, UserPlus, ArrowRight, BookOpen, PenLine } from 'lucide-react'
import { cn } from '@/lib/utils'

export function RegisterView() {
  const { setUser } = useAuth()
  const { navigate } = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'reader' | 'author'>('reader')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await api.register({ name: name.trim(), email: email.trim(), password, role })
      setUser(res.user)
      toast.success(`Welcome aboard, ${res.user.name}`)
      navigate({ name: 'home' })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <RevealOnScroll>
          <div className="text-center mb-10">
            <div className="inline-flex w-14 h-14 rounded-2xl glass-panel items-center justify-center mb-6">
              <UserPlus className="w-6 h-6 text-[#6ee7b7]" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-[#e8e6e1] mb-3">
              <TextReveal text="Join the journey" stagger={30} />
            </h1>
            <p className="text-[#8a8884] text-sm">Create your account and start exploring</p>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={100}>
          <GlassPanel className="p-8">
            <form onSubmit={submit} className="space-y-5">
              <div>
                <label className="premium-label">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="premium-input"
                  required
                  minLength={2}
                />
              </div>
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
                  placeholder="Min 6 characters"
                  className="premium-input"
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="premium-label">Choose your role</label>
                <div className="grid grid-cols-2 gap-3">
                  <RoleOption
                    active={role === 'reader'}
                    onClick={() => setRole('reader')}
                    icon={<BookOpen className="w-4 h-4" />}
                    label="Reader"
                    desc="Read & comment"
                  />
                  <RoleOption
                    active={role === 'author'}
                    onClick={() => setRole('author')}
                    icon={<PenLine className="w-4 h-4" />}
                    label="Author"
                    desc="Write stories"
                  />
                </div>
              </div>

              <MagneticButton type="submit" variant="accent" className="w-full !py-3" disabled={busy}>
                {busy ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</>
                ) : (
                  <>Create Account <ArrowRight className="w-4 h-4" /></>
                )}
              </MagneticButton>
            </form>
          </GlassPanel>
        </RevealOnScroll>

        <div className="text-center mt-8">
          <p className="text-[#8a8884] text-sm mb-2">Already have an account?</p>
          <MagneticButton variant="ghost" onClick={() => navigate({ name: 'login' })}>
            Sign in
          </MagneticButton>
        </div>
      </div>
    </div>
  )
}

function RoleOption({
  active,
  onClick,
  icon,
  label,
  desc,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  desc: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex flex-col items-start gap-1.5 p-4 rounded-xl border transition-all text-left',
        active
          ? 'bg-white/[0.06] border-white/15 text-[#e8e6e1]'
          : 'bg-transparent border-white/[0.06] text-[#8a8884] hover:border-white/10',
      )}
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        {icon}
        {label}
      </span>
      <span className="text-xs text-[#5a5854] normal-case">{desc}</span>
    </button>
  )
}
