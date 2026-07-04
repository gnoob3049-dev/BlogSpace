'use client'

import { useRouter } from '@/store/router'
import { Train } from 'lucide-react'

export function Footer() {
  const { navigate } = useRouter()
  return (
    <footer className="mt-auto border-t border-white/[0.06] glass-nav">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg glass-panel flex items-center justify-center">
              <Train className="w-4 h-4 text-[#6ee7b7]" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[#e8e6e1] text-sm font-semibold tracking-tight">BlogSpace</span>
              <span className="text-[0.55rem] tracking-[0.15em] text-[#8a8884] mt-0.5 uppercase">Est. 2024</span>
            </div>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-[0.7rem] tracking-wide text-[#8a8884] uppercase">
            <button onClick={() => navigate({ name: 'home' })} className="hover:text-[#e8e6e1] transition-colors">
              Departures
            </button>
            <span className="opacity-30">/</span>
            <button onClick={() => navigate({ name: 'discover' })} className="hover:text-[#e8e6e1] transition-colors">
              Discover
            </button>
            <span className="opacity-30">/</span>
            <button onClick={() => navigate({ name: 'sitemap' })} className="hover:text-[#e8e6e1] transition-colors">
              Station Map
            </button>
            <span className="opacity-30">/</span>
            <button onClick={() => navigate({ name: 'leaderboard' })} className="hover:text-[#e8e6e1] transition-colors">
              Conductors
            </button>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2 text-[0.65rem] text-[#8a8884] tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6ee7b7] pulse-glow" />
            <span className="uppercase">All systems online</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
