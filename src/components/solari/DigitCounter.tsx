'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * DigitHousing — a stat number rendered inside individual "digit housing"
 * cells. Each digit counts up with a flip animation.
 */
export function DigitCounter({
  value,
  className,
  duration = 1200,
  length,
}: {
  value: number
  className?: string
  duration?: number
  /** Pad to a minimum number of digits */
  length?: number
}) {
  const [display, setDisplay] = useState(0)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const start = performance.now()
    const from = 0
    const to = value
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      // easeOutQuart
      const eased = 1 - Math.pow(1 - t, 4)
      setDisplay(Math.round(from + (to - from) * eased))
      if (t < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [value, duration])

  const str = String(display)
  const targetLen = Math.max(length ?? 0, str.length)
  const padded = str.padStart(targetLen, '0')

  return (
    <span className={cn('inline-flex', className)}>
      {Array.from(padded).map((d, i) => (
        <span
          key={i}
          className="digit-housing digit-settle inline-flex items-center justify-center w-[1.1em] h-[1.4em] mx-[1px] text-amber-glow"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          {d}
        </span>
      ))}
    </span>
  )
}
