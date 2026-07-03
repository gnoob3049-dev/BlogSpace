'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

/**
 * ScrollToTop — a floating flap-style button that appears after scrolling
 * down, and smoothly scrolls back to the top when clicked.
 */
export function ScrollToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      className="fixed bottom-6 right-6 z-50 flap-button !w-11 !h-11 !p-0 flex items-center justify-center flap-press"
      style={{
        animation: 'scrolltop-in 0.25s ease-out',
      }}
    >
      <ArrowUp className="w-4 h-4" />
      <style>{`
        @keyframes scrolltop-in {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </button>
  )
}
