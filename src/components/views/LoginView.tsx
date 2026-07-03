'use client'

import { useState } from 'react'
import { api } from '@/lib/api/client'
import { useAuth } from '@/store/auth'
import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText, FlapScramble } from '@/components/solari/FlapText'
import { SolariInput, SolariLabel } from '@/components/solari/Inputs'
import { toast } from 'sonner'
import { Loader2, LogIn, Train } from 'lucide-react'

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
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center">
        <div className="inline-flex digit-housing items-center justify-center w-14 h-14 mb-3">
          <LogIn className="w-7 h-7 text-[#e8a840]" />
        </div>
        <h1 className="text-2xl sm:text-3xl text-[#f5c265] text-amber-glow tracking-wide">
          <FlapText text="CHECK IN" stagger={40} />
        </h1>
        <p className="text-amber-dim text-[0.65rem] tracking-[0.25em] uppercase mt-2">
          <FlapScramble text="PRESENT YOUR CREDENTIALS" duration={1100} />
        </p>
      </div>

      <DisplayPanel glow className="p-6 sm:p-8">
        <form onSubmit={submit} className="space-y-4 relative z-10">
          <div>
            <SolariLabel>Email</SolariLabel>
            <SolariInput
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@station.io"
              autoComplete="email"
              required
            />
          </div>
          <div>
            <SolariLabel>Password</SolariLabel>
            <SolariInput
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>
          <GrooveDivider className="!my-5" />
          <FlapButton type="submit" variant="accent" size="lg" className="w-full" disabled={busy}>
            {busy ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> CHECKING IN...
              </>
            ) : (
              <>
                <Train className="w-4 h-4" /> BOARD
              </>
            )}
          </FlapButton>
        </form>
      </DisplayPanel>

      {/* Demo accounts */}
      <DisplayPanel className="p-5">
        <div className="flex items-center gap-3 mb-3">
          <StatusDot label="DEMO TICKETS" />
          <div className="flex-1 groove-divider" />
        </div>
        <div className="space-y-2 text-xs">
          <DemoRow label="ADMIN" email="admin@blogspace.io" pw="admin123" onClick={() => demo('admin@blogspace.io', 'admin123')} />
          <DemoRow label="AUTHOR" email="ada@blogspace.io" pw="author123" onClick={() => demo('ada@blogspace.io', 'author123')} />
          <DemoRow label="READER" email="reader@blogspace.io" pw="reader123" onClick={() => demo('reader@blogspace.io', 'reader123')} />
        </div>
      </DisplayPanel>

      <div className="text-center">
        <p className="text-amber-dim text-xs tracking-widest mb-2">NO TICKET YET?</p>
        <FlapButton variant="ghost" onClick={() => navigate({ name: 'register' })}>
          REGISTER FOR A BOARDING PASS
        </FlapButton>
      </div>
    </div>
  )
}

function DemoRow({ label, email, pw, onClick }: { label: string; email: string; pw: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between gap-2 p-2 border border-[#2a2a2a] hover:border-[#4a3a16] hover:bg-[#1c1c1c] transition-colors text-left"
    >
      <span className="flex items-center gap-2">
        <span className="category-tag">{label}</span>
        <span className="text-[#8a6a28] text-[0.7rem]">{email}</span>
      </span>
      <span className="text-[#5a4a20] text-[0.65rem] tracking-widest">{pw}</span>
    </button>
  )
}
