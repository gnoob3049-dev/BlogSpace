'use client'

import { useEffect, useState } from 'react'
import { api, type Post } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { useAuth, isAuthor, isAdmin } from '@/store/auth'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText, FlapScramble } from '@/components/solari/FlapText'
import { DigitCounter } from '@/components/solari/DigitCounter'
import { Map, Home, Compass, Bookmark, PenLine, BarChart3, Shield, User as UserIcon, LogIn, Train, ArrowRight, Clock } from 'lucide-react'
import { dateBoard } from '@/lib/format'

const CATEGORIES = ['Tech', 'Lifestyle', 'Education', 'Design', 'Travel']

export function SitemapView() {
  const { navigate } = useRouter()
  const { user } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.listPosts({ page: 1, limit: 50 }).then((r) => setPosts(r.posts)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const routes = [
    { name: 'Home', icon: <Home className="w-4 h-4" />, route: { name: 'home' } as const, desc: 'ALL DEPARTURES', public: true },
    { name: 'Discover', icon: <Compass className="w-4 h-4" />, route: { name: 'discover' } as const, desc: 'BROWSE BY TAG/CATEGORY', public: true },
    { name: 'Saved', icon: <Bookmark className="w-4 h-4" />, route: { name: 'bookmarks' } as const, desc: 'YOUR READING LIST', public: false },
    { name: 'Write', icon: <PenLine className="w-4 h-4" />, route: { name: 'write' } as const, desc: 'NEW DEPARTURE', public: false, role: 'author' },
    { name: 'Stats', icon: <BarChart3 className="w-4 h-4" />, route: { name: 'dashboard' } as const, desc: 'ENGAGEMENT REPORT', public: false, role: 'author' },
    { name: 'Admin', icon: <Shield className="w-4 h-4" />, route: { name: 'admin' } as const, desc: 'CONTROL TOWER', public: false, role: 'admin' },
    { name: 'Profile', icon: <UserIcon className="w-4 h-4" />, route: { name: 'profile' } as const, desc: 'YOUR TICKET', public: false },
    { name: 'Login', icon: <LogIn className="w-4 h-4" />, route: { name: 'login' } as const, desc: 'CHECK IN', public: true },
  ]

  return (
    <div className="space-y-6">
      <button onClick={() => navigate({ name: 'home' })} className="flap-button !px-3 !py-2 text-[0.65rem] uppercase">
        <Home className="w-3.5 h-3.5" /> ALL DEPARTURES
      </button>

      {/* Hero */}
      <DisplayPanel glow className="px-5 py-8 sm:px-8 sm:py-10 crt-scanlines crt-vignette">
        <div className="relative z-10 text-center">
          <div className="inline-flex digit-housing items-center justify-center w-14 h-14 mb-3">
            <Map className="w-7 h-7 text-[#e8a840] text-amber-glow" />
          </div>
          <h1 className="text-2xl sm:text-4xl text-[#f5c265] text-amber-glow tracking-wide">
            <FlapText text="STATION MAP" stagger={30} />
          </h1>
          <p className="text-amber-dim text-[0.65rem] tracking-[0.25em] uppercase mt-3">
            <FlapScramble text="NAVIGATE ALL PLATFORMS · LINES · DESTINATIONS" duration={1300} />
          </p>
        </div>
      </DisplayPanel>

      <GrooveDivider />

      {/* Routes — terminal platforms */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <StatusDot label="PLATFORMS" />
          <span className="text-[0.7rem] text-amber-dim tracking-widest">{routes.length} ROUTES</span>
          <div className="flex-1 groove-divider" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {routes.map((r, i) => {
            const locked = !r.public && !user
            const roleLocked = r.role === 'author' && !isAuthor(user)
            const adminLocked = r.role === 'admin' && !isAdmin(user)
            const disabled = locked || roleLocked || adminLocked
            return (
              <button
                key={r.name}
                onClick={() => !disabled && navigate(r.route)}
                disabled={disabled}
                className={`post-card display-panel p-4 text-left flex flex-col gap-2 group relative ${
                  disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                }`}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className="card-corner card-corner-tl" />
                <span className="card-corner card-corner-tr" />
                <span className="card-corner card-corner-bl" />
                <span className="card-corner card-corner-br" />
                <div className="flex items-center justify-between">
                  <span className="digit-housing inline-flex items-center justify-center w-8 h-8 text-[#e8a840]">
                    {r.icon}
                  </span>
                  <span className="text-[0.5rem] text-amber-dim tracking-widest uppercase">
                    {r.public ? 'OPEN' : disabled ? 'LOCKED' : 'READY'}
                  </span>
                </div>
                <h3 className="display-text text-sm">{r.name}</h3>
                <p className="text-[0.55rem] text-amber-dim tracking-widest uppercase">{r.desc}</p>
                {!disabled && (
                  <div className="flex items-center gap-1 text-[0.55rem] text-[#8a6a28] mt-auto group-hover:text-[#e8a840] transition-colors">
                    <Train className="w-3 h-3" /> DEPART <ArrowRight className="w-3 h-3" />
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <GrooveDivider />

      {/* Categories — transit lines */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <StatusDot label="LINES" />
          <span className="text-[0.7rem] text-amber-dim tracking-widest">{CATEGORIES.length} CATEGORIES</span>
          <div className="flex-1 groove-divider" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {CATEGORIES.map((c, i) => {
            const count = posts.filter((p) => p.category === c).length
            return (
              <button
                key={c}
                onClick={() => navigate({ name: 'discover' })}
                className={`post-card display-panel cat-stripe cat-${c} p-4 text-left flex flex-col gap-2 group relative`}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className={`category-tag cat-${c} w-fit`}>{c}</span>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[0.55rem] text-amber-dim tracking-widest uppercase">Departures</span>
                  <DigitCounter value={count} length={2} />
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <GrooveDivider />

      {/* Recent departures list */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <StatusDot label="DESTINATIONS" />
          <span className="text-[0.7rem] text-amber-dim tracking-widest">{posts.length} TOTAL</span>
          <div className="flex-1 groove-divider" />
        </div>
        {loading ? (
          <DisplayPanel className="p-6 text-center text-amber-dim text-xs tracking-widest">LOADING...</DisplayPanel>
        ) : (
          <DisplayPanel className="overflow-hidden">
            <div className="solari-scroll max-h-96 overflow-y-auto">
              {posts.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => navigate({ name: 'post', id: p.id })}
                  className="w-full flex items-center gap-3 p-3 border-b border-[#232323] last:border-b-0 hover:bg-[#1a1a1a] text-left transition-colors"
                >
                  <span className="digit-housing shrink-0 w-7 h-7 flex items-center justify-center text-[#f5c265] text-amber-glow text-xs">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={`category-tag cat-${p.category} shrink-0 !text-[0.5rem] !py-0`}>{p.category}</span>
                  <span className="display-text text-xs flex-1 truncate">{p.title}</span>
                  <span className="text-[0.55rem] text-amber-dim tracking-wider shrink-0 hidden sm:inline">
                    <Clock className="w-2.5 h-2.5 inline mr-1" />
                    {dateBoard(p.createdAt)}
                  </span>
                  <ArrowRight className="w-3 h-3 text-amber-dim shrink-0" />
                </button>
              ))}
            </div>
          </DisplayPanel>
        )}
      </div>
    </div>
  )
}
