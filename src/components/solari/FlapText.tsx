'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * FlapText — renders text with a character-by-character flip animation.
 * Each character starts rotated on the X axis and flips down into place
 * with a slight stagger.
 */
export function FlapText({
  text,
  className,
  stagger = 45,
  delay = 0,
  as: Tag = 'span',
}: {
  text: string
  className?: string
  stagger?: number
  delay?: number
  as?: React.ElementType
}) {
  return (
    <Tag className={cn('inline-block', className)}>
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          className="flap-flip-in"
          style={{
            animationDelay: `${delay + i * stagger}ms`,
            whiteSpace: 'pre',
          }}
        >
          {ch}
        </span>
      ))}
    </Tag>
  )
}

/**
 * FlapScramble — a "loading" demo: a row of flaps cycles through random
 * characters before settling on the final text. Recreates the Solari
 * board "searching" effect.
 */
export function FlapScramble({
  text,
  className,
  duration = 1200,
  as: Tag = 'span',
}: {
  text: string
  className?: string
  duration?: number
  as?: React.ElementType
}) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#*<>-_/'
  const [display, setDisplay] = useState<string>(text)
  const settledRef = useRef(false)

  useEffect(() => {
    settledRef.current = false
    const frames = Math.max(8, Math.floor(duration / 60))
    let frame = 0
    const finalText = text
    const interval = setInterval(() => {
      frame++
      const progress = frame / frames
      const revealed = Math.floor(progress * finalText.length)
      const next = Array.from(finalText)
        .map((ch, i) => {
          if (ch === ' ') return ' '
          if (i < revealed) return ch
          return chars[Math.floor(Math.random() * chars.length)]
        })
        .join('')
      setDisplay(next)
      if (frame >= frames) {
        clearInterval(interval)
        setDisplay(finalText)
        settledRef.current = true
      }
    }, 60)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, duration])

  return (
    <Tag className={cn('inline-block', className)}>
      {Array.from(display).map((ch, i) => (
        <span
          key={i}
          className={cn(!settledRef.current && ch !== ' ' && 'scramble-flicker')}
          style={{ whiteSpace: 'pre' }}
        >
          {ch}
        </span>
      ))}
    </Tag>
  )
}
