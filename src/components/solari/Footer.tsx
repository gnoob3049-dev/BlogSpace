'use client'

import { useRouter } from '@/store/router'
import { StatusDot } from '@/components/solari/DisplayPanel'
import { FlapScramble } from '@/components/solari/FlapText'
import { Train } from 'lucide-react'

export function Footer() {
  const { navigate } = useRouter()
  return (
    <footer className="mt-auto display-panel !rounded-none border-x-0 border-b-0">
      <div className="mx-auto max-w-6xl px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        {/* Logo + tagline */}
        <div className="flex items-center gap-3">
          <span className="digit-housing inline-flex items-center justify-center w-7 h-7 text-[#e8a840]">
            <Train className="w-4 h-4" />
          </span>
          <div className="flex flex-col items-start leading-none">
            <span className="text-[#f5c265] tracking-[0.2em] text-sm">
              <FlapScramble text="BLOGSPACE" duration={1000} />
            </span>
            <span className="text-amber-dim text-[0.55rem] tracking-[0.3em] mt-0.5">EST. 2024 · TERMINAL 3</span>
          </div>
        </div>

        {/* Flip-clock style year */}
        <div className="flex items-center gap-2">
          <span className="text-amber-dim text-[0.5rem] tracking-[0.3em] uppercase">SINCE</span>
          <span className="flip-digit px-1.5 py-0.5 text-[#f5c265] text-amber-glow text-xs tabular-nums tracking-widest">
            2024
          </span>
        </div>

        {/* Links + status */}
        <div className="flex items-center gap-4 text-[0.6rem] tracking-[0.2em] text-amber-dim uppercase">
          <button onClick={() => navigate({ name: 'home' })} className="hover:text-[#e8a840] transition-colors">
            Departures
          </button>
          <span className="opacity-40">·</span>
          <button onClick={() => navigate({ name: 'sitemap' })} className="hover:text-[#e8a840] transition-colors">
            Station Map
          </button>
          <span className="opacity-40">·</span>
          <button onClick={() => navigate({ name: 'leaderboard' })} className="hover:text-[#e8a840] transition-colors">
            Conductors
          </button>
          <span className="opacity-40">·</span>
          <span className="hidden sm:inline">Press <kbd className="text-[#f5c265]">?</kbd> for shortcuts</span>
          <span className="opacity-40 hidden sm:inline">·</span>
          <StatusDot label="ONLINE" />
        </div>
      </div>
    </footer>
  )
}
