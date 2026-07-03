'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api/client'
import { useAuth } from '@/store/auth'
import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText } from '@/components/solari/FlapText'
import { SolariInput, SolariTextarea, SolariLabel } from '@/components/solari/Inputs'
import { toast } from 'sonner'
import { ArrowLeft, Save, Loader2, UserCog } from 'lucide-react'
import { dateLong } from '@/lib/format'

export function ProfileView() {
  const { user, setUser, logout } = useAuth()
  const { navigate } = useRouter()
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (user) {
      setName(user.name)
      setBio(user.bio ?? '')
    }
  }, [user])

  if (!user) {
    return (
      <DisplayPanel className="p-12 text-center">
        <p className="text-amber-dim tracking-[0.2em] text-sm">NOT CHECKED IN</p>
        <FlapButton className="mt-4" onClick={() => navigate({ name: 'login' })}>
          PROCEED TO CHECK-IN
        </FlapButton>
      </DisplayPanel>
    )
  }

  const save = async () => {
    if (name.trim().length < 2) {
      toast.error('Name too short')
      return
    }
    setBusy(true)
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), bio: bio.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Update failed')
      setUser(data.user)
      toast.success('Profile updated')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Update failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        onClick={() => navigate({ name: 'home' })}
        className="flap-button !px-3 !py-2 text-[0.65rem] uppercase"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> ALL DEPARTURES
      </button>

      <div className="flex items-center gap-3">
        <StatusDot label="YOUR TICKET" />
        <div className="flex-1 groove-divider" />
      </div>

      <h1 className="text-2xl sm:text-3xl text-[#f5c265] text-amber-glow tracking-wide flex items-center gap-3">
        <UserCog className="w-7 h-7" />
        <FlapText text="MY PROFILE" stagger={30} />
      </h1>

      <DisplayPanel glow className="p-6 sm:p-8">
        <div className="relative z-10 space-y-5">
          {/* Avatar + role */}
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatarUrl} alt={user.name} className="w-16 h-16 solari-avatar object-cover" />
            ) : (
              <span className="w-16 h-16 digit-housing flex items-center justify-center text-2xl text-[#e8a840]">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="flex flex-col gap-1">
              <span className="category-tag inline-flex w-fit">{user.role.toUpperCase()}</span>
              <span className="text-amber-dim text-[0.6rem] tracking-widest">
                ON BOARD SINCE {dateLong(user.createdAt ?? new Date().toISOString())}
              </span>
              <span className="text-amber-dim text-[0.65rem]">{user.email}</span>
            </div>
          </div>

          <GrooveDivider />

          <div>
            <SolariLabel>Display Name</SolariLabel>
            <SolariInput value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          </div>

          <div>
            <SolariLabel>Bio</SolariLabel>
            <SolariTextarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              maxLength={500}
              placeholder="TELL TRAVELLERS ABOUT YOURSELF..."
            />
            <p className="text-amber-dim text-[0.6rem] tracking-widest mt-1 text-right">{bio.length}/500</p>
          </div>

          <GrooveDivider />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <FlapButton
              variant="danger"
              onClick={async () => {
                await logout()
                navigate({ name: 'home' })
              }}
            >
              SIGN OUT
            </FlapButton>
            <FlapButton variant="accent" size="lg" onClick={save} disabled={busy}>
              {busy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> SAVING...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> SAVE CHANGES
                </>
              )}
            </FlapButton>
          </div>
        </div>
      </DisplayPanel>
    </div>
  )
}
