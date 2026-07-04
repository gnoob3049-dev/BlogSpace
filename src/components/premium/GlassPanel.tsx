'use client'

import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * GlassPanel — a frosted glass container with backdrop-blur and subtle
 * gradient overlay. The foundation of the premium UI.
 */
export function GlassPanel({
  children,
  className,
  glow = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { glow?: boolean }) {
  return (
    <div
      className={cn('glass-panel relative', glow && 'ambient-glow', className)}
      {...props}
    >
      {glow && <div className="relative z-10">{children}</div>}
      {!glow && children}
    </div>
  )
}
