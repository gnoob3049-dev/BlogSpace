'use client'

import { useEffect, useState } from 'react'
import { api, type Post } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapText } from '@/components/solari/FlapText'
import { MessageSquare, Heart, ArrowRight, ArrowLeft } from 'lucide-react'
import { readingTime } from '@/lib/format'

/**
 * RelatedPosts — shows up to 3 related posts (same category first,
 * then others) at the bottom of a post detail page.
 */
export function RelatedPosts({ postId, category }: { postId: string; category: string }) {
  const { navigate } = useRouter()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await api.relatedPosts(postId)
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
  }, [postId])

  if (loading || posts.length === 0) return null

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <StatusDot label="CONNECTING DEPARTURES" />
        <span className="text-[0.6rem] text-amber-dim tracking-widest uppercase">SAME LINE · {category}</span>
        <div className="flex-1 groove-divider" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {posts.map((p, i) => (
          <button
            key={p.id}
            onClick={() => navigate({ name: 'post', id: p.id })}
            className={`post-card display-panel cat-stripe cat-${p.category} p-4 text-left flex flex-col gap-2 group`}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`category-tag cat-${p.category}`}>{p.category}</span>
              <span className="text-[0.55rem] text-amber-dim tracking-widest">{readingTime(p.content)}m</span>
            </div>
            <h4 className="display-text text-xs leading-snug line-clamp-2 group-hover:text-[#f5c265]">
              {p.title}
            </h4>
            <GrooveDivider className="!my-1" />
            <div className="flex items-center justify-between text-[0.6rem] text-amber-dim tracking-wider">
              <span className="truncate max-w-[100px]">{p.author.name}</span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1">
                  <Heart className="w-2.5 h-2.5" />
                  {p.likeCount ?? 0}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="w-2.5 h-2.5" />
                  {p._count?.comments ?? 0}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
      <div className="flex justify-center mt-4">
        <button
          onClick={() => navigate({ name: 'home' })}
          className="flap-button !px-4 !py-2 text-[0.6rem] uppercase tracking-widest inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-3 h-3" />
          <FlapText text="ALL DEPARTURES" stagger={20} />
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  )
}
