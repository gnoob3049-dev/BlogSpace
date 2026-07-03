'use client'

import { useRouter } from '@/store/router'
import { useAuth, isAuthor, isAdmin } from '@/store/auth'
import { FlapButton } from '@/components/solari/FlapButton'
import { StatusDot } from '@/components/solari/DisplayPanel'
import { FlapScramble } from '@/components/solari/FlapText'
import { LiveClock } from '@/components/solari/LiveClock'
import { Train, Home, PenLine, Shield, LogIn, LogOut, User as UserIcon, Bookmark, BarChart3, Compass } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'

export function Header() {
  const { route, navigate } = useRouter()
  const { user, logout } = useAuth()
  const [busy, setBusy] = useState(false)

  const navItem = (active: boolean, label: string, icon: React.ReactNode, onClick: () => void) => (
    <button
      onClick={onClick}
      className={cn(
        'flap-button !px-3 !py-2 text-[0.65rem] uppercase',
        active && '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]',
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        {icon}
        {label}
      </span>
    </button>
  )

  const handleLogout = async () => {
    setBusy(true)
    await logout()
    setBusy(false)
    navigate({ name: 'home' })
  }

  return (
    <header className="sticky top-0 z-40 display-panel !rounded-none border-x-0 border-t-0 relative overflow-hidden">
      <div className="board-status-sweep" />
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
        {/* Logo */}
        <button
          onClick={() => navigate({ name: 'home' })}
          className="flex items-center gap-3 group"
        >
          <span className="digit-housing inline-flex items-center justify-center w-9 h-9 text-[#e8a840] text-amber-glow">
            <Train className="w-5 h-5" />
          </span>
          <span className="flex flex-col items-start leading-none">
            <span className="text-[#f5c265] text-lg tracking-[0.2em] text-amber-glow">
              <FlapScramble text="BLOGSPACE" duration={900} />
            </span>
            <span className="text-[0.55rem] tracking-[0.3em] text-amber-dim mt-0.5">
              DEPARTURE BOARD · TERMINAL 3
            </span>
          </span>
        </button>

        {/* Nav */}
        <nav className="flex items-center gap-1.5 flex-wrap">
          <LiveClock className="mr-1 hidden md:inline-flex" />
          <StatusDot label="LIVE" className="hidden lg:inline-flex" />
          {navItem(route.name === 'home', 'Home', <Home className="w-3.5 h-3.5" />, () => navigate({ name: 'home' }))}
          {navItem(route.name === 'discover', 'Discover', <Compass className="w-3.5 h-3.5" />, () => navigate({ name: 'discover' }))}
          {user &&
            navItem(route.name === 'bookmarks', 'Saved', <Bookmark className="w-3.5 h-3.5" />, () => navigate({ name: 'bookmarks' }))}
          {isAuthor(user) &&
            navItem(route.name === 'write', 'Write', <PenLine className="w-3.5 h-3.5" />, () => navigate({ name: 'write' }))}
          {isAuthor(user) &&
            navItem(route.name === 'dashboard', 'Stats', <BarChart3 className="w-3.5 h-3.5" />, () => navigate({ name: 'dashboard' }))}
          {isAdmin(user) &&
            navItem(route.name === 'admin', 'Admin', <Shield className="w-3.5 h-3.5" />, () => navigate({ name: 'admin' }))}
          {user && (
            <button
              onClick={() => navigate({ name: 'profile' })}
              className={cn(
                'flap-button !px-3 !py-2 text-[0.65rem] uppercase',
                route.name === 'profile' && '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]',
              )}
            >
              <span className="inline-flex items-center gap-1.5 max-w-[120px]">
                <UserIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{user.name}</span>
              </span>
            </button>
          )}
          {!user ? (
            <>
              {navItem(route.name === 'login', 'Login', <LogIn className="w-3.5 h-3.5" />, () => navigate({ name: 'login' }))}
              <FlapButton size="sm" variant="accent" onClick={() => navigate({ name: 'register' })}>
                Board Now
              </FlapButton>
            </>
          ) : (
            <FlapButton size="sm" variant="danger" onClick={handleLogout} disabled={busy}>
              <LogOut className="w-3.5 h-3.5" />
              {busy ? '...' : 'Exit'}
            </FlapButton>
          )}
        </nav>
      </div>
    </header>
  )
}
