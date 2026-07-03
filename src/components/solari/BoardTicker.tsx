'use client'

import { useEffect, useState } from 'react'
import { api, type Post } from '@/lib/api/client'

/**
 * BoardTicker — a thin scrolling schedule strip under the header, like
 * the real-time arrivals ticker at a station. Shows upcoming "departures"
 * (recent posts) with their time + destination (title) + gate (category).
 */
export function BoardTicker() {
  const [posts, setPosts] = useState<Post[]>([])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await api.listPosts({ page: 1, limit: 12 })
        if (active) setPosts(res.posts)
      } catch {
        /* ignore */
      }
    })()
    return () => {
      active = false
    }
  }, [])

  if (posts.length === 0) return null

  // duplicate the list so the marquee loops seamlessly
  const items = [...posts, ...posts]

  return (
    <div className="board-ticker display-panel !rounded-none border-x-0 !py-1.5">
      <div className="board-ticker-track items-center gap-6 px-4">
        {items.map((p, i) => {
          const date = new Date(p.createdAt)
          const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
          return (
            <span key={i} className="inline-flex items-center gap-2 text-[0.65rem] tracking-widest">
              <span className="text-[#f5c265] text-amber-glow tabular-nums">{time}</span>
              <span className="text-amber-dim">▸</span>
              <span className="text-[#e8a840] max-w-[220px] truncate">{p.title}</span>
              <span className="text-amber-dim">·</span>
              <span className="category-tag !text-[0.5rem] !py-0 !px-1.5">{p.category}</span>
              <span className="text-amber-dim">·</span>
              <span className="text-[#8a6a28]">GATE {String((i % 9) + 1)}</span>
              <span className="text-amber-dim mx-2">◆</span>
            </span>
          )
        })}
      </div>
    </div>
  )
}
