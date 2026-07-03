'use client'

import { useState } from 'react'
import { Share2, Check, Link as LinkIcon } from 'lucide-react'
import { toast } from 'sonner'

/**
 * ShareButton — copies a link to the current post to the clipboard.
 * Shows a brief "COPIED" confirmation with a flap-style flip.
 */
export function ShareButton({ postId, size = 'md' }: { postId: string; size?: 'sm' | 'md' }) {
  const [copied, setCopied] = useState(false)
  const sz = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'

  const handleShare = async () => {
    const url = `${window.location.origin}/?post=${postId}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success('Link copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback for non-secure contexts
      const ta = document.createElement('textarea')
      ta.value = url
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
        setCopied(true)
        toast.success('Link copied to clipboard')
        setTimeout(() => setCopied(false), 2000)
      } catch {
        toast.error('Could not copy link')
      }
      document.body.removeChild(ta)
    }
  }

  return (
    <button
      onClick={handleShare}
      aria-label="Copy link"
      className="inline-flex items-center gap-1.5 text-[0.7rem] tracking-widest uppercase text-amber-dim hover:text-[#e8a840] transition-colors"
    >
      {copied ? (
        <>
          <Check className={`${sz} text-[#f5c265] text-amber-glow`} />
          <span className="text-[#f5c265]">COPIED</span>
        </>
      ) : (
        <>
          <Share2 className={sz} />
          <span>SHARE</span>
        </>
      )}
    </button>
  )
}

/** A compact icon-only version for tight spaces */
export function ShareIconButton({ postId }: { postId: string }) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = `${window.location.origin}/?post=${postId}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success('Link copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy link')
    }
  }

  return (
    <button
      onClick={handleShare}
      aria-label="Copy link"
      className="flap-button !px-2 !py-1.5 text-[0.6rem] !text-[#e8a840] !border-[#4a3a16] hover:!bg-[#241d0a]"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-[#f5c265]" /> : <LinkIcon className="w-3.5 h-3.5" />}
    </button>
  )
}
