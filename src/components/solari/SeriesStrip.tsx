'use client'

import { useEffect, useState } from 'react'
import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapText } from '@/components/solari/FlapText'
import { Layers, ArrowRight, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

type SeriesPost = {
  id: string
  title: string
  category: string
  seriesOrder: number | null
  createdAt: string
}

/**
 * SeriesStrip — displays a horizontal navigation strip showing all posts
 * in the same series, highlighting the current post.
 */
export function SeriesStrip({ seriesName, currentPostId }: { seriesName: string; currentPostId: string }) {
  const { navigate } = useRouter()
  const [posts, setPosts] = useState<SeriesPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch(`/api/series/${encodeURIComponent(seriesName)}`)
        const data = await res.json()
        if (active) setPosts(data.posts ?? [])
      } catch {
        /* ignore */
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [seriesName])

  if (loading || posts.length < 2) return null

  const currentIndex = posts.findIndex((p) => p.id === currentPostId)

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <Layers className="w-4 h-4 text-[#f5c265] text-amber-glow" />
        <span className="text-[0.7rem] tracking-[0.25em] text-[#f5c265] text-amber-glow uppercase">
          <FlapText text="SERIES" stagger={25} />
        </span>
        <span className="text-[0.65rem] text-[#c9a452] tracking-wide truncate">· {seriesName}</span>
        <div className="flex-1 groove-divider" />
        <span className="text-[0.55rem] text-amber-dim tracking-widest">
          {currentIndex + 1} / {posts.length}
        </span>
      </div>
      <DisplayPanel className="p-4 overflow-x-auto solari-scroll">
        <div className="flex items-center gap-2 min-w-min">
          {posts.map((p, i) => {
            const isCurrent = p.id === currentPostId
            const isPast = currentIndex !== -1 && i < currentIndex
            return (
              <button
                key={p.id}
                onClick={() => navigate({ name: 'post', id: p.id })}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 border shrink-0 transition-colors min-w-[180px]',
                  isCurrent
                    ? 'border-[#5a4a20] bg-[#241d0a]'
                    : 'border-[#2a2a2a] hover:border-[#4a3a16] hover:bg-[#1c1c1c]',
                )}
              >
                <span className={cn(
                  'digit-housing shrink-0 w-6 h-6 flex items-center justify-center text-xs tabular-nums',
                  isCurrent ? 'text-[#f5c265] text-amber-glow' : isPast ? 'text-[#7ad48a]' : 'text-amber-dim',
                )}>
                  {isPast && !isCurrent ? <Check className="w-3 h-3" /> : String(p.seriesOrder ?? i + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col items-start min-w-0">
                  <span className={cn(
                    'text-[0.7rem] leading-tight line-clamp-1 text-left',
                    isCurrent ? 'text-[#f5c265]' : 'text-[#c9a452]',
                  )}>
                    {p.title}
                  </span>
                  <span className="text-[0.5rem] text-amber-dim tracking-widest uppercase mt-0.5">
                    {isCurrent ? 'CURRENT' : isPast ? 'READ' : 'NEXT'}
                  </span>
                </div>
                {i < posts.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-amber-dim opacity-40 shrink-0 ml-1" />
                )}
              </button>
            )
          })}
        </div>
      </DisplayPanel>
    </div>
  )
}
