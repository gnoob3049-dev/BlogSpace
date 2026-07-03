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
import { Loader2, UserPlus, BookOpen, PenLine } from 'lucide-react'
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
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center">
        <div className="inline-flex digit-housing items-center justify-center w-14 h-14 mb-3">
          <UserPlus className="w-7 h-7 text-[#e8a840]" />
        </div>
        <h1 className="text-2xl sm:text-3xl text-[#f5c265] text-amber-glow tracking-wide">
          <FlapText text="ISSUE TICKET" stagger={40} />
        </h1>
        <p className="text-amber-dim text-[0.65rem] tracking-[0.25em] uppercase mt-2">
          <FlapScramble text="OBTAIN YOUR BOARDING PASS" duration={1100} />
        </p>
      </div>

      <DisplayPanel glow className="p-6 sm:p-8">
        <form onSubmit={submit} className="space-y-4 relative z-10">
          <div>
            <SolariLabel>Name</SolariLabel>
            <SolariInput
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="YOUR NAME"
              required
              minLength={2}
            />
          </div>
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
              placeholder="MIN 6 CHARACTERS"
              autoComplete="new-password"
              required
              minLength={6}
            />
          </div>

          <GrooveDivider className="!my-5" />

          {/* Role selector */}
          <div>
            <SolariLabel>Passenger Class</SolariLabel>
            <div className="grid grid-cols-2 gap-2">
              <RoleOption
                active={role === 'reader'}
                onClick={() => setRole('reader')}
                icon={<BookOpen className="w-4 h-4" />}
                label="READER"
                desc="Read & comment"
              />
              <RoleOption
                active={role === 'author'}
                onClick={() => setRole('author')}
                icon={<PenLine className="w-4 h-4" />}
                label="AUTHOR"
                desc="Write posts"
              />
            </div>
          </div>

          <GrooveDivider className="!my-5" />

          <FlapButton type="submit" variant="accent" size="lg" className="w-full" disabled={busy}>
            {busy ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> ISSUING...
              </>
            ) : (
              <>OBTAIN TICKET</>
            )}
          </FlapButton>
        </form>
      </DisplayPanel>

      <div className="text-center">
        <p className="text-amber-dim text-xs tracking-widest mb-2">ALREADY HAVE A TICKET?</p>
        <FlapButton variant="ghost" onClick={() => navigate({ name: 'login' })}>
          PROCEED TO CHECK-IN
        </FlapButton>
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
        'flap-button !flex-col !items-start !gap-1 !py-3 !px-3 text-left',
        active && '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]',
      )}
    >
      <span className="inline-flex items-center gap-2 text-[0.7rem] tracking-widest">
        {icon}
        {label}
      </span>
      <span className="text-[0.6rem] text-amber-dim tracking-wider normal-case">{desc}</span>
    </button>
  )
}
