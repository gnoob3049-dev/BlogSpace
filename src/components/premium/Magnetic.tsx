'use client'

import { useRef, type ReactNode, type MouseEvent } from 'react'
import { cn } from '@/lib/utils'

/**
 * Magnetic — wraps children with a magnetic hover effect. The element
 * subtly follows the cursor when hovered, then springs back on leave.
 */
export function Magnetic({
  children,
  className,
  strength = 0.3,
}: {
  children: ReactNode
  className?: string
  strength?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`
  }

  const handleMouseLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.transform = 'translate(0, 0)'
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn('magnetic inline-block', className)}
    >
      {children}
    </div>
  )
}

/**
 * MagneticButton — a premium button with magnetic hover + glassmorphism.
 */
export function MagneticButton({
  children,
  onClick,
  variant = 'default',
  className,
  disabled,
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'default' | 'accent' | 'ghost'
  className?: string
  disabled?: boolean
  type?: 'button' | 'submit'
}) {
  const variantClass =
    variant === 'accent'
      ? 'premium-btn-accent'
      : variant === 'ghost'
        ? 'premium-btn-ghost'
        : ''

  return (
    <Magnetic strength={0.2}>
      <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={cn('premium-btn', variantClass, className)}
      >
        {children}
      </button>
    </Magnetic>
  )
}
