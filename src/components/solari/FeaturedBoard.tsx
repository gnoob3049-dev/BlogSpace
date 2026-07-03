'use client'

import { useEffect, useState } from 'react'
import { api, type Post } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapText } from '@/components/solari/FlapText'
import { MessageSquare, Heart, TrendingUp, ArrowRight } from 'lucide-react'

/**
 * FeaturedBoard — a horizontal "featured departures" strip showing the
 * top 3 posts by engagement (likes×2 + comments). Styled like a compact
 * schedule row.
 */
export function FeaturedBoard() {
  const { navigate } = useRouter()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await api.featuredPosts()
        if (active) setPosts(res.posts.filter((p) => (p._count?.likes ?? 0) + (p._count?.comments ?? 0) > 0 || true).slice(0, 3))
      } catch {
        /* ignore */
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  if (loading || posts.length === 0) return null

  return (
    <DisplayPanel glow className="overflow-hidden">
      <div className="relative z-10 p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-4 h-4 text-[#f5c265] text-amber-glow" />
          <span className="text-[0.7rem] tracking-[0.25em] text-[#f5c265] text-amber-glow uppercase">
            <FlapText text="FEATURED DEPARTURES" stagger={30} />
          </span>
          <StatusDot label="TRENDING" />
          <div className="flex-1 groove-divider" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {posts.map((p, i) => {
            const likes = p._count?.likes ?? 0
            const comments = p._count?.comments ?? 0
            return (
              <button
                key={p.id}
                onClick={() => navigate({ name: 'post', id: p.id })}
                className="group flex items-center gap-3 p-3 border border-[#2a2a2a] hover:border-[#5a4a20] hover:bg-[#1c1c1c] transition-colors text-left"
              >
                <span className="digit-housing shrink-0 w-8 h-8 flex items-center justify-center text-[#f5c265] text-amber-glow text-sm">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="category-tag !text-[0.55rem] !py-0">{p.category}</span>
                  </div>
                  <h4 className="display-text text-xs leading-snug line-clamp-2 group-hover:text-[#f5c265]">
                    {p.title}
                  </h4>
                  <div className="flex items-center gap-3 mt-1.5 text-[0.6rem] text-amber-dim tracking-wider">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-2.5 h-2.5" />
                      {likes}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="w-2.5 h-2.5" />
                      {comments}
                    </span>
                    <span className="text-[#8a6a28] truncate">{p.author.name}</span>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-amber-dim group-hover:text-[#e8a840] transition-colors shrink-0" />
              </button>
            )
          })}
        </div>
      </div>
    </DisplayPanel>
  )
}
