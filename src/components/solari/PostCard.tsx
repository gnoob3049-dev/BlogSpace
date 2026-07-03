'use client'

import { useRouter } from '@/store/router'
import type { Post } from '@/lib/api/client'
import { DisplayPanel, StatusDot } from '@/components/solari/DisplayPanel'
import { LikeButton } from '@/components/solari/LikeButton'
import { BookmarkButton } from '@/components/solari/BookmarkButton'
import { FlapDigit } from '@/components/solari/FlapDigit'
import { MessageSquare, Clock, BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'
import { readingTime } from '@/lib/format'

export function PostCard({ post, index = 0, searchQuery = '' }: { post: Post; index?: number; searchQuery?: string }) {
  const { navigate } = useRouter()
  const date = new Date(post.createdAt)
  const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const dateStr = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase()

  const excerpt = post.content
    .replace(/[#>*`_~\-\[\]!]/g, '')
    .replace(/\n+/g, ' ')
    .slice(0, 120)
    .trim()

  const mins = readingTime(post.content)
  const likeCount = post.likeCount ?? post._count?.likes ?? 0
  // Deterministic "gate" number from post id (1-12) for the departure board theme
  const gateNum = (post.id.split('').reduce((s, c) => s + c.charCodeAt(0), 0) % 12) + 1

  return (
    <article
      className={`post-card display-panel aged-paper cat-stripe cat-${post.category} cursor-pointer flex flex-col overflow-hidden relative`}
      style={{ animationDelay: `${index * 60}ms` }}
      onClick={() => navigate({ name: 'post', id: post.id })}
    >
      <span className="card-corner card-corner-tl" />
      <span className="card-corner card-corner-tr" />
      <span className="card-corner card-corner-bl" />
      <span className="card-corner card-corner-br" />
      {/* Cover image as a "destination" tile */}
      <div className="relative h-40 overflow-hidden border-b border-[#333] bg-[#0a0a0a]">
        {post.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverImage}
            alt={post.title}
            className="cover-img w-full h-full object-cover solari-avatar opacity-80"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-amber-dim text-xs tracking-[0.3em]">
            NO IMAGE
          </div>
        )}
        {/* category tag */}
        <span className={`category-tag cat-${post.category} absolute top-2 left-2 z-10`}>{post.category}</span>
        {/* time stamp like a departure time */}
        <span className="absolute top-2 right-2 z-10 digit-housing px-2 py-0.5 text-[0.65rem] text-[#f5c265] tracking-widest">
          {timeStr}
        </span>
        {/* gate number overlay with mechanical flip */}
        <div className="absolute bottom-2 right-2 z-10 flex items-center gap-1 digit-housing px-1.5 py-0.5">
          <span className="text-[0.45rem] text-amber-dim tracking-[0.2em] uppercase">GATE</span>
          <FlapDigit
            value={String(gateNum).padStart(2, '0')}
            className="text-[0.7rem] text-[#f5c265] text-amber-glow tracking-widest"
            duration={700}
            delay={index * 80}
          />
        </div>
      </div>

      <div className="flex flex-col flex-1 p-4 gap-3">
        <h3 className="display-text text-base leading-snug line-clamp-2 group-hover:text-[#f5c265]">
          <HighlightedText text={post.title} query={searchQuery} />
        </h3>

        <p className="text-[#8a6a28] text-xs leading-relaxed line-clamp-3 flex-1">
          {excerpt}…
        </p>

        {/* Footer row: author + date + comments */}
        <div className="groove-divider mt-1" />
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              navigate({ name: 'author', id: post.author.id })
            }}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity min-w-0"
          >
            {post.author.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={post.author.avatarUrl}
                alt={post.author.name}
                className="w-6 h-6 solari-avatar object-cover"
              />
            ) : (
              <span className="w-6 h-6 digit-housing flex items-center justify-center text-[0.6rem] text-[#e8a840]">
                {post.author.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <span className="text-[0.7rem] text-[#e8a840] truncate max-w-[90px]">
              {post.author.name}
            </span>
          </button>

          <div className="flex items-center gap-3 text-[0.6rem] text-amber-dim tracking-wider">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {dateStr}
            </span>
            <span className="inline-flex items-center gap-1">
              <BookOpen className="w-3 h-3" />
              {mins}m
            </span>
            {typeof post._count?.comments === 'number' && (
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                {post._count.comments}
              </span>
            )}
            <span onClick={(e) => e.stopPropagation()}>
              <LikeButton postId={post.id} initialLiked={!!post.liked} initialCount={likeCount} />
            </span>
            <span onClick={(e) => e.stopPropagation()}>
              <BookmarkButton postId={post.id} initialBookmarked={!!post.bookmarked} />
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

/** Skeleton placeholder while posts load */
export function PostCardSkeleton() {
  return (
    <div className="display-panel overflow-hidden">
      <div className="h-40 bg-[#0a0a0a] border-b border-[#333] animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-[#1f1f1f] w-3/4 animate-pulse" />
        <div className="h-3 bg-[#1a1a1a] w-full animate-pulse" />
        <div className="h-3 bg-[#1a1a1a] w-5/6 animate-pulse" />
        <div className="groove-divider" />
        <div className="flex justify-between pt-1">
          <div className="h-3 bg-[#1f1f1f] w-20 animate-pulse" />
          <div className="h-3 bg-[#1f1f1f] w-12 animate-pulse" />
        </div>
      </div>
    </div>
  )
}

/** Section heading styled like a board row label */
export function BoardRowLabel({
  label,
  value,
  className,
}: {
  label: string
  value?: string
  className?: string
}) {
  return (
    <div className={cn('flex items-center gap-3 mb-3', className)}>
      <StatusDot label={label} />
      {value && <span className="text-[0.7rem] text-amber-dim tracking-widest">{value}</span>}
      <div className="flex-1 groove-divider" />
    </div>
  )
}

/** Highlights matching search query text in amber-bright with a subtle background. */
function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query || !query.trim()) return <>{text}</>
  const q = query.trim()
  const lower = text.toLowerCase()
  const ql = q.toLowerCase()
  const parts: React.ReactNode[] = []
  let i = 0
  let key = 0
  while (i < text.length) {
    const idx = lower.indexOf(ql, i)
    if (idx === -1) {
      parts.push(text.slice(i))
      break
    }
    if (idx > i) parts.push(text.slice(i, idx))
    parts.push(
      <mark
        key={key++}
        className="bg-[rgba(232,168,64,0.25)] text-[#f5c265] text-amber-glow rounded-sm px-0.5"
        style={{ boxShadow: 'inset 0 0 0 1px rgba(232,168,64,0.3)' }}
      >
        {text.slice(idx, idx + q.length)}
      </mark>,
    )
    i = idx + q.length
  }
  return <>{parts}</>
}
