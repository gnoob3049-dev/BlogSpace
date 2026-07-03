'use client'

import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

/** Solari-styled text input */
export const SolariInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn('solari-input w-full px-3 py-2.5 text-sm', className)}
      {...props}
    />
  ),
)
SolariInput.displayName = 'SolariInput'

/** Solari-styled textarea */
export const SolariTextarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn('solari-input w-full px-3 py-2.5 text-sm resize-y leading-relaxed', className)}
      {...props}
    />
  ),
)
SolariTextarea.displayName = 'SolariTextarea'

/** Solari-styled label */
export function SolariLabel({ children, className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        'block text-[0.65rem] uppercase tracking-[0.2em] text-amber-dim mb-1.5',
        className,
      )}
      {...props}
    >
      {children}
    </label>
  )
}
