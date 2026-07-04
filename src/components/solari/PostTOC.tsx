'use client'

import { useEffect, useMemo, useState } from 'react'
import { List, Hash } from 'lucide-react'

type Heading = { id: string; text: string; level: number }

/**
 * PostTOC — a sticky table of contents generated from markdown headings.
 * Extracts H1/H2/H3 from the rendered prose, links to them, and
 * highlights the active section on scroll.
 */
export function PostTOC({ markdown }: { markdown: string }) {
  const headings = useMemo(() => {
    const lines = markdown.split('\n')
    const found: Heading[] = []
    let inCodeBlock = false
    for (const line of lines) {
      if (line.trim().startsWith('```')) {
        inCodeBlock = !inCodeBlock
        continue
      }
      if (inCodeBlock) continue
      const m = line.match(/^(#{1,3})\s+(.+)/)
      if (m) {
        const level = m[1].length
        const text = m[2].replace(/[#*`_~]/g, '').trim()
        const id = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
        found.push({ id, text, level })
      }
    }
    return found
  }, [markdown])

  const [activeId, setActiveId] = useState('')

  // Track active heading on scroll
  useEffect(() => {
    if (headings.length === 0) return
    const onScroll = () => {
      const prose = document.querySelector('.prose-premium')
      if (!prose) return
      const proseRect = prose.getBoundingClientRect()
      // find the heading whose top is closest to ~120px from viewport top
      let best = ''
      let bestDist = Infinity
      for (const h of headings) {
        const el = document.getElementById(h.id)
        if (!el) continue
        const dist = Math.abs(el.getBoundingClientRect().top - 120)
        if (dist < bestDist && el.getBoundingClientRect().top < proseRect.bottom) {
          bestDist = dist
          best = h.id
        }
      }
      setActiveId(best)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [headings])

  if (headings.length < 2) return null

  return (
    <nav className="hidden xl:block sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto solari-scroll">
      <div className="display-panel p-4">
        <div className="flex items-center gap-2 mb-3">
          <List className="w-3.5 h-3.5 text-[#f5c265] text-amber-glow" />
          <span className="text-[0.6rem] tracking-[0.25em] text-[#f5c265] text-amber-glow uppercase">On This Departure</span>
        </div>
        <ul className="space-y-1">
          {headings.map((h) => (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  const el = document.getElementById(h.id)
                  if (el) {
                    const top = el.getBoundingClientRect().top + window.scrollY - 110
                    window.scrollTo({ top, behavior: 'smooth' })
                  }
                }}
                className={`block text-[0.7rem] leading-relaxed tracking-wide transition-colors hover:text-[#f5c265] ${
                  h.level === 1 ? 'pl-0' : h.level === 2 ? 'pl-3' : 'pl-6'
                } ${activeId === h.id ? 'text-[#f5c265] text-amber-glow' : 'text-amber-dim'}`}
              >
                {h.level > 1 && <Hash className="w-2.5 h-2.5 inline mr-1 opacity-50" />}
                {h.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
