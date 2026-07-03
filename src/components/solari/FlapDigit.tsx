'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

const FLAP_CHARS = '0123456789ABCDEFGHIJKLMNPQRSTUVWXYZ#*'

/**
 * FlapDigit — a single split-flap digit that cycles through random
 * characters before settling on the target value, mimicking the
 * mechanical flip of a real Solari board.
 */
export function FlapDigit({
  value,
  className,
  duration = 800,
  delay = 0,
}: {
  value: string
  className?: string
  duration?: number
  delay?: number
}) {
  const [display, setDisplay] = useState(value)
  const [flipping, setFlipping] = useState(true)

  useEffect(() => {
    setFlipping(true)
    const frames = Math.max(6, Math.floor(duration / 50))
    let frame = 0
    const startDelay = setTimeout(() => {
      const interval = setInterval(() => {
        frame++
        if (frame >= frames) {
          setDisplay(value)
          setFlipping(false)
          clearInterval(interval)
        } else {
          // bias toward the target as we get closer
          const progress = frame / frames
          if (Math.random() < progress * 0.3) {
            setDisplay(value)
          } else {
            setDisplay(FLAP_CHARS[Math.floor(Math.random() * FLAP_CHARS.length)])
          }
        }
      }, 50)
    }, delay)
    return () => clearTimeout(startDelay)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center tabular-nums',
        flipping && 'scramble-flicker',
        className,
      )}
      style={{
        transformOrigin: 'center',
        transform: flipping ? 'perspective(60px) rotateX(0deg)' : 'perspective(60px) rotateX(0deg)',
      }}
    >
      {display}
    </span>
  )
}
