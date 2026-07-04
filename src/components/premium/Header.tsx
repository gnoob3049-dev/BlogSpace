'use client'

import { useRouter } from '@/store/router'
import { useAuth, isAuthor, isAdmin } from '@/store/auth'
import { Magnetic } from '@/components/premium/Magnetic'
import { Home, PenLine, Shield, LogIn, LogOut, User as UserIcon, Bookmark, BarChart3, Compass, Train } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState, useEffect } from 'react'

export function Header() {
  const { route, navigate } = useRouter()
  const { user, logout } = useAuth()
  const [busy, setBusy] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navItem = (active: boolean, label: string, icon: React.ReactNode, onClick: () => void) => (
    <Magnetic strength={0.15}>
      <button
        onClick={onClick}
        className={cn(
          'relative flex items-center gap-1.5 px-3 py-2 text-[0.7rem] font-medium tracking-wide uppercase transition-colors duration-300 rounded-full',
          active
            ? 'text-[#e8e6e1] bg-white/5 border border-white/10'
            : 'text-[#8a8884] hover:text-[#e8e6e1] border border-transparent',
        )}
      >
        {icon}
        <span className="hidden sm:inline">{label}</span>
      </button>
    </Magnetic>
  )

  const handleLogout = async () => {
    setBusy(true)
    await logout()
    setBusy(false)
    navigate({ name: 'home' })
  }

  return (
    <header className={cn(
      'sticky top-0 z-40 transition-all duration-500',
      scrolled ? 'glass-nav border-b' : 'bg-transparent border-b border-transparent',
    )}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 py-4">
          {/* Logo */}
          <Magnetic strength={0.1}>
            <button
              onClick={() => navigate({ name: 'home' })}
              className="flex items-center gap-3 group"
            >
              <div className="relative w-9 h-9 rounded-xl glass-panel flex items-center justify-center overflow-hidden">
                <Train className="w-4 h-4 text-[#6ee7b7] relative z-10" />
                <div className="absolute inset-0 bg-gradient-to-br from-[#6ee7b7]/10 to-transparent" />
              </div>
              <div className="flex flex-col items-start leading-none">
                <span className="text-[#e8e6e1] text-base font-semibold tracking-tight">
                  BlogSpace
                </span>
                <span className="text-[0.55rem] tracking-[0.15em] text-[#8a8884] mt-0.5 uppercase">
                  Spatial Publishing
                </span>
              </div>
            </button>
          </Magnetic>

          {/* Nav */}
          <nav className="flex items-center gap-1">
            {navItem(route.name === 'home', 'Home', <Home className="w-3.5 h-3.5" />, () => navigate({ name: 'home' }))}
            {navItem(route.name === 'discover', 'Discover', <Compass className="w-3.5 h-3.5" />, () => navigate({ name: 'discover' }))}
            {user && navItem(route.name === 'bookmarks', 'Saved', <Bookmark className="w-3.5 h-3.5" />, () => navigate({ name: 'bookmarks' }))}
            {isAuthor(user) && navItem(route.name === 'write', 'Write', <PenLine className="w-3.5 h-3.5" />, () => navigate({ name: 'write' }))}
            {isAuthor(user) && navItem(route.name === 'dashboard', 'Stats', <BarChart3 className="w-3.5 h-3.5" />, () => navigate({ name: 'dashboard' }))}
            {isAdmin(user) && navItem(route.name === 'admin', 'Admin', <Shield className="w-3.5 h-3.5" />, () => navigate({ name: 'admin' }))}
            {user && (
              <Magnetic strength={0.15}>
                <button
                  onClick={() => navigate({ name: 'profile' })}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-2 text-[0.7rem] font-medium tracking-wide uppercase transition-colors duration-300 rounded-full',
                    route.name === 'profile'
                      ? 'text-[#e8e6e1] bg-white/5 border border-white/10'
                      : 'text-[#8a8884] hover:text-[#e8e6e1] border border-transparent',
                  )}
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline truncate max-w-[80px]">{user.name}</span>
                </button>
              </Magnetic>
            )}
            {!user ? (
              <>
                {navItem(route.name === 'login', 'Login', <LogIn className="w-3.5 h-3.5" />, () => navigate({ name: 'login' }))}
                <Magnetic strength={0.2}>
                  <button
                    onClick={() => navigate({ name: 'register' })}
                    className="premium-btn premium-btn-accent text-[0.7rem] !py-2"
                  >
                    Get Started
                  </button>
                </Magnetic>
              </>
            ) : (
              <Magnetic strength={0.15}>
                <button
                  onClick={handleLogout}
                  disabled={busy}
                  className="flex items-center gap-1.5 px-3 py-2 text-[0.7rem] font-medium tracking-wide uppercase text-[#8a8884] hover:text-[#e85d5d] transition-colors duration-300 rounded-full"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{busy ? '...' : 'Exit'}</span>
                </button>
              </Magnetic>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
