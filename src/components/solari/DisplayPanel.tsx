'use client'

import { cn } from '@/lib/utils'

/**
 * DisplayPanel — a dark recessed display housing with inset shadow and
 * horizontal vent lines in the background.
 */
export function DisplayPanel({
  children,
  className,
  glow = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { glow?: boolean }) {
  return (
    <div
      className={cn(
        'display-panel relative',
        glow && 'solari-glow',
        className,
      )}
      {...props}
    >
      {glow && <div className="relative z-10">{children}</div>}
      {!glow && children}
    </div>
  )
}

/**
 * GrooveDivider — a 1px physical groove: light on top, dark on bottom.
 */
export function GrooveDivider({ className }: { className?: string }) {
  return <div className={cn('groove-divider w-full', className)} />
}

/**
 * StatusDot — a small blinking amber dot for "live" indicators.
 */
export function StatusDot({ className, label }: { className?: string; label?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className="amber-blink inline-block w-1.5 h-1.5 rounded-full bg-[#e8a840] shadow-[0_0_6px_rgba(232,168,64,0.8)]" />
      {label && <span className="text-[0.65rem] tracking-[0.2em] text-amber-dim uppercase">{label}</span>}
    </span>
  )
}
