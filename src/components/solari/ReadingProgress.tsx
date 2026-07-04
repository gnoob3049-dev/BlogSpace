'use client'

import { useEffect, useState, useMemo } from 'react'

type SectionMarker = { top: number; label: string }

/**
 * ReadingProgress — a fixed amber bar at the top of the viewport that
 * fills as the user scrolls through the article. Includes section
 * markers (ticks at each heading) and a percentage readout.
 */
export function ReadingProgress() {
  const [progress, setProgress] = useState(0)
  const [sections, setSections] = useState<SectionMarker[]>([])

  // collect heading positions after mount + on resize
  useEffect(() => {
    const collect = () => {
      const headings = document.querySelectorAll('.prose-premium h1[id], .prose-premium h2[id], .prose-premium h3[id]')
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const markers: SectionMarker[] = []
      headings.forEach((h) => {
        const el = h as HTMLElement
        const top = docHeight > 0 ? (el.offsetTop / docHeight) * 100 : 0
        markers.push({ top: Math.min(100, top), label: el.textContent || '' })
      })
      setSections(markers)
    }
    collect()
    window.addEventListener('resize', collect)
    // re-collect after images/fonts load
    const t = setTimeout(collect, 1000)
    return () => {
      window.removeEventListener('resize', collect)
      clearTimeout(t)
    }
  }, [])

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
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      {/* Progress bar track */}
      <div className="h-[3px] bg-[#0a0a0a] relative">
        {/* Section markers */}
        {sections.map((s, i) => (
          <div
            key={i}
            className="absolute top-0 h-[3px] w-[1px] bg-[#5a4a20] opacity-60"
            style={{ left: `${s.top}%` }}
            title={s.label}
          />
        ))}
        {/* Fill */}
        <div
          className="h-full transition-[width] duration-100 ease-out"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(to right, #8a6a28, #e8a840, #f5c265)',
            boxShadow: '0 0 8px rgba(232,168,64,0.6)',
          }}
        />
      </div>
      {/* Percentage badge — shows on scroll */}
      {progress > 2 && progress < 99 && (
        <div
          className="absolute top-1 right-4 digit-housing px-2 py-0.5 text-[0.55rem] text-[#f5c265] text-amber-glow tabular-nums tracking-widest transition-opacity duration-200"
          style={{ opacity: progress > 5 ? 1 : 0 }}
        >
          {Math.round(progress)}%
        </div>
      )}
    </div>
  )
}
