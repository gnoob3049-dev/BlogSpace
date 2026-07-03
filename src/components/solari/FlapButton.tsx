'use client'

import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

/**
 * FlapButton — a button styled like a single pressable flap row.
 * Dark background, amber text; on hover the background lightens as if
 * the flap is being pressed.
 */
export const FlapButton = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'default' | 'danger' | 'ghost' | 'accent'
    size?: 'sm' | 'md' | 'lg'
  }
>(({ className, variant = 'default', size = 'md', children, ...props }, ref) => {
  const sizes = {
    sm: 'text-[0.7rem] px-3 py-1.5 tracking-widest',
    md: 'text-xs px-5 py-2.5 tracking-[0.15em]',
    lg: 'text-sm px-7 py-3 tracking-[0.18em]',
  }
  const variants = {
    default: 'flap-button',
    accent:
      'flap-button !bg-[#241d0a] !border-[#5a4a20] hover:!bg-[#2e2410] !text-[#f5c265]',
    danger:
      'flap-button !border-[#5a2a20] hover:!bg-[#2e1408] !text-[#d97757]',
    ghost:
      '!bg-transparent !border-transparent !shadow-none hover:!bg-[#1c1c1c] !text-[#8a6a28] hover:!text-[#e8a840]',
  }
  return (
    <button
      ref={ref}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 uppercase font-mono select-none',
        sizes[size],
        variants[variant],
        className,
      )}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  )
})
FlapButton.displayName = 'FlapButton'
