'use client'

import { useReadingStreak } from '@/hooks/use-reading-streak'
import { DisplayPanel } from '@/components/solari/DisplayPanel'
import { FlapDigit } from '@/components/solari/FlapDigit'
import { Flame, TrendingUp, Calendar } from 'lucide-react'

/**
 * StreakBadge — displays the user's consecutive-day reading streak with
 * a flame icon. Shown on the home hero when streak >= 1.
 */
export function StreakBadge() {
  const streak = useReadingStreak()

  if (streak.currentStreak === 0) return null

  const isHot = streak.currentStreak >= 3

  return (
    <DisplayPanel className={`inline-flex items-center gap-3 px-4 py-2 ${isHot ? 'stat-tile-glow' : ''}`}>
      <Flame className={`w-5 h-5 ${isHot ? 'text-[#d97757] flame-glow' : 'text-[#e8a840] text-amber-glow'}`} />
      <div className="flex flex-col items-start leading-none">
        <span className="text-[0.5rem] text-amber-dim tracking-[0.25em] uppercase">Reading Streak</span>
        <div className="flex items-baseline gap-1.5 mt-0.5">
          <FlapDigit
            value={String(streak.currentStreak)}
            className="text-lg text-[#f5c265] text-amber-glow tabular-nums"
            duration={600}
          />
          <span className="text-[0.65rem] text-[#e8a840] tracking-widest uppercase">
            {streak.currentStreak === 1 ? 'DAY' : 'DAYS'}
          </span>
        </div>
      </div>
      <div className="w-px h-8 bg-[#333]" />
      <div className="flex flex-col items-start leading-none">
        <span className="text-[0.5rem] text-amber-dim tracking-[0.25em] uppercase flex items-center gap-1">
          <TrendingUp className="w-2.5 h-2.5" /> Best
        </span>
        <span className="text-sm text-[#c9a452] tabular-nums mt-0.5">{streak.longestStreak}</span>
      </div>
      <div className="w-px h-8 bg-[#333] hidden sm:block" />
      <div className="hidden sm:flex flex-col items-start leading-none">
        <span className="text-[0.5rem] text-amber-dim tracking-[0.25em] uppercase flex items-center gap-1">
          <Calendar className="w-2.5 h-2.5" /> Total
        </span>
        <span className="text-sm text-[#c9a452] tabular-nums mt-0.5">{streak.totalVisits}</span>
      </div>
    </DisplayPanel>
  )
}
