'use client'

import { useEffect, useState } from 'react'
import { api, type Post } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapText } from '@/components/solari/FlapText'
import { TrendingUp, Heart, MessageSquare, Bookmark, Flame, ArrowRight } from 'lucide-react'
import { dateBoard } from '@/lib/format'

type TrendingPost = Post & { score: number }

/**
 * TrendingWidget — "Popular This Week" section showing top 5 posts by
 * engagement score (likes×3 + comments×2 + bookmarks) from the last 7 days.
 */
export function TrendingWidget() {
  const { navigate } = useRouter()
  const [posts, setPosts] = useState<TrendingPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await api.trendingPosts()
        if (active) setPosts(res.posts)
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

  const maxScore = Math.max(...posts.map((p) => p.score), 1)

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <Flame className="w-4 h-4 text-[#d97757] text-amber-glow flame-glow" />
        <span className="text-[0.7rem] tracking-[0.25em] text-[#f5c265] text-amber-glow uppercase">
          <FlapText text="POPULAR THIS WEEK" stagger={25} />
        </span>
        <StatusDot label="HOT" />
        <div className="flex-1 groove-divider" />
      </div>
      <DisplayPanel className="overflow-hidden">
        <div className="divide-y divide-[#232323]">
          {posts.map((p, i) => {
            const barWidth = (p.score / maxScore) * 100
            return (
              <button
                key={p.id}
                onClick={() => navigate({ name: 'post', id: p.id })}
                className="w-full flex items-center gap-3 p-3 hover:bg-[#1a1a1a] transition-colors text-left group"
              >
                {/* Rank */}
                <span className="digit-housing shrink-0 w-7 h-7 flex items-center justify-center text-[#f5c265] text-amber-glow text-xs tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {/* Content + bar */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`category-tag cat-${p.category} !text-[0.5rem] !py-0 shrink-0`}>{p.category}</span>
                    <h4 className="display-text text-xs line-clamp-1 group-hover:text-[#f5c265] flex-1 min-w-0">{p.title}</h4>
                  </div>
                  {/* Engagement bar */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-[#0a0a0a] border border-[#2a2a2a] relative overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#d97757] to-[#e8a840] transition-all"
                        style={{ width: `${barWidth}%`, boxShadow: '0 0 6px rgba(232,168,64,0.3)' }}
                      />
                    </div>
                    <div className="flex items-center gap-2 text-[0.55rem] text-amber-dim tracking-wider shrink-0">
                      <span className="inline-flex items-center gap-0.5"><Heart className="w-2.5 h-2.5" />{p.likeCount ?? 0}</span>
                      <span className="inline-flex items-center gap-0.5"><MessageSquare className="w-2.5 h-2.5" />{p._count?.comments ?? 0}</span>
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-3 h-3 text-amber-dim group-hover:text-[#e8a840] shrink-0 transition-colors" />
              </button>
            )
          })}
        </div>
      </DisplayPanel>
    </div>
  )
}
