'use client'

import { useEffect, useState } from 'react'

/**
 * LiveClock — a real-time clock rendered in flap-style digit housings.
 * Updates every minute and re-flips the changed digits. Styled like a
 * station master clock.
 */
export function LiveClock({ className }: { className?: string }) {
  const [time, setTime] = useState(() => new Date())

  useEffect(() => {
    // align to the next minute boundary, then tick each minute
    const now = new Date()
    const msToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds()
    let interval: ReturnType<typeof setInterval>
    const timeout = setTimeout(() => {
      setTime(new Date())
      interval = setInterval(() => setTime(new Date()), 60 * 1000)
    }, msToNextMinute)
    return () => {
      clearTimeout(timeout)
      if (interval) clearInterval(interval)
    }
  }, [])

  const hh = String(time.getHours()).padStart(2, '0')
  const mm = String(time.getMinutes()).padStart(2, '0')
  // a key that changes each minute to retrigger the flip animation
  const key = `${hh}${mm}`

  return (
    <div className={`inline-flex items-center gap-2 ${className ?? ''}`} aria-label={`Current time ${hh}:${mm}`}>
      <span className="text-[0.5rem] tracking-[0.25em] text-amber-dim uppercase hidden sm:inline">SCHD</span>
      <div className="inline-flex items-center">
        {Array.from(hh).map((d, i) => (
          <span
            key={`h${key}-${i}`}
            className="digit-housing digit-settle inline-flex items-center justify-center w-[1.05em] h-[1.4em] mx-[1px] text-[0.8rem] text-[#f5c265] text-amber-glow tabular-nums"
          >
            {d}
          </span>
        ))}
        <span className="mx-1 text-[#e8a840] text-amber-glow animate-pulse">:</span>
        {Array.from(mm).map((d, i) => (
          <span
            key={`m${key}-${i}`}
            className="digit-housing digit-settle inline-flex items-center justify-center w-[1.05em] h-[1.4em] mx-[1px] text-[0.8rem] text-[#f5c265] text-amber-glow tabular-nums"
          >
            {d}
          </span>
        ))}
      </div>
    </div>
  )
}
