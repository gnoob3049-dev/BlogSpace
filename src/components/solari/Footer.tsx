'use client'

import { useRouter } from '@/store/router'
import { StatusDot } from '@/components/solari/DisplayPanel'
import { FlapScramble } from '@/components/solari/FlapText'

export function Footer() {
  const { navigate } = useRouter()
  return (
    <footer className="mt-auto display-panel !rounded-none border-x-0 border-b-0">
      <div className="mx-auto max-w-6xl px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex items-center gap-3">
          <span className="text-[#f5c265] tracking-[0.2em] text-sm">
            <FlapScramble text="BLOGSPACE" duration={1000} />
          </span>
          <span className="text-amber-dim text-[0.6rem] tracking-[0.25em]">EST. 2024</span>
        </div>
        <div className="flex items-center gap-4 text-[0.6rem] tracking-[0.2em] text-amber-dim uppercase">
          <button onClick={() => navigate({ name: 'home' })} className="hover:text-[#e8a840] transition-colors">
            Departures
          </button>
          <span className="opacity-40">·</span>
          <span>All trains depart on time</span>
          <span className="opacity-40">·</span>
          <StatusDot label="ONLINE" />
        </div>
      </div>
    </footer>
  )
}
