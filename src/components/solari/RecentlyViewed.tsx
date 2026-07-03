'use client'

import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapText } from '@/components/solari/FlapText'
import { History, ArrowRight, Trash2, Clock } from 'lucide-react'
import type { RecentPost } from '@/hooks/use-recently-viewed'

/**
 * RecentlyViewed — displays recently viewed posts as a compact horizontal
 * strip on the home page. Shows nothing if the list is empty.
 */
export function RecentlyViewed({ posts, onClear }: { posts: RecentPost[]; onClear: () => void }) {
  const { navigate } = useRouter()

  if (posts.length === 0) return null

  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <History className="w-4 h-4 text-[#f5c265] text-amber-glow" />
        <span className="text-[0.7rem] tracking-[0.25em] text-[#f5c265] text-amber-glow uppercase">
          <FlapText text="RECENTLY VIEWED" stagger={25} />
        </span>
        <div className="flex-1 groove-divider" />
        <button
          onClick={onClear}
          className="flap-button !px-2 !py-1 text-[0.55rem] uppercase tracking-widest !text-[#8a6a28] hover:!text-[#d97757]"
          aria-label="Clear history"
        >
          <Trash2 className="w-3 h-3" />
          CLEAR
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {posts.map((p, i) => (
          <button
            key={p.id}
            onClick={() => navigate({ name: 'post', id: p.id })}
            className={`post-card display-panel cat-stripe cat-${p.category} p-3 text-left flex flex-col gap-2 group`}
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <div className="flex items-center justify-between gap-1">
              <span className={`category-tag cat-${p.category} !text-[0.5rem] !py-0`}>{p.category}</span>
              <span className="text-[0.5rem] text-amber-dim inline-flex items-center gap-0.5">
                <Clock className="w-2.5 h-2.5" />
                {timeAgo(p.viewedAt)}
              </span>
            </div>
            <h4 className="display-text text-[0.7rem] leading-snug line-clamp-2 group-hover:text-[#f5c265]">
              {p.title}
            </h4>
            <div className="flex items-center gap-1 text-[0.55rem] text-amber-dim mt-auto">
              <span className="truncate">{p.authorName}</span>
              <ArrowRight className="w-2.5 h-2.5 ml-auto group-hover:text-[#e8a840] transition-colors" />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'now'
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  return `${days}d`
}
