'use client'

import { useEffect, useState } from 'react'

/**
 * ReadingProgress — a fixed amber bar at the top of the viewport that
 * fills as the user scrolls through the article. Styled like a flap
 * board loading indicator.
 */
export function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none">
      <div
        className="h-full transition-[width] duration-100 ease-out"
        style={{
          width: `${progress}%`,
          background: 'linear-gradient(to right, #8a6a28, #e8a840, #f5c265)',
          boxShadow: '0 0 8px rgba(232,168,64,0.6)',
        }}
      />
    </div>
  )
}
