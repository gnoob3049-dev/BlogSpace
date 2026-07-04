'use client'

import { useRouter } from '@/store/router'
import type { Post } from '@/lib/api/client'
import { LikeButton } from '@/components/solari/LikeButton'
import { BookmarkButton } from '@/components/solari/BookmarkButton'
import { MessageSquare, Clock, BookOpen, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { readingTime } from '@/lib/format'

export function PremiumPostCard({ post, index = 0, searchQuery = '' }: { post: Post; index?: number; searchQuery?: string }) {
  const { navigate } = useRouter()
  const date = new Date(post.createdAt)
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()

  const excerpt = post.content
    .replace(/[#>*`_~\-\[\]!]/g, '')
    .replace(/\n+/g, ' ')
    .slice(0, 100)
    .trim()

  const mins = readingTime(post.content)
  const likeCount = post.likeCount ?? post._count?.likes ?? 0

  return (
    <article
      className="post-card-premium gradient-border flex flex-col group"
      style={{
        animation: `fade-in-up 0.6s cubic-bezier(0.22,1,0.36,1) both`,
        animationDelay: `${index * 80}ms`,
      }}
      onClick={() => navigate({ name: 'post', id: post.id })}
    >
      {/* Cover */}
      <div className="relative h-48 overflow-hidden bg-white/[0.02]">
        {post.coverImage ? (
          <img
            src={post.coverImage}
            alt={post.title}
            className="cover-img w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-12 h-12 rounded-full glass-panel flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#8a8884]" />
            </div>
          </div>
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060606] via-transparent to-transparent" />
        {/* Category tag */}
        <div className="absolute top-3 left-3 z-10">
          <span className="tag-premium backdrop-blur-md">{post.category}</span>
        </div>
        {/* Arrow icon */}
        <div className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full glass-panel flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <ArrowUpRight className="w-4 h-4 text-[#e8e6e1]" />
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5 gap-3 relative z-10">
        <h3 className="text-[#e8e6e1] text-base font-medium leading-snug tracking-tight line-clamp-2 group-hover:text-white transition-colors">
          {post.title}
        </h3>

        <p className="text-[#8a8884] text-sm leading-relaxed line-clamp-2 flex-1">
          {excerpt}…
        </p>

        {/* Meta */}
        <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.04]">
          <button
            onClick={(e) => { e.stopPropagation(); navigate({ name: 'author', id: post.author.id }) }}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity min-w-0"
          >
            {post.author.avatarUrl ? (
              <img src={post.author.avatarUrl} alt={post.author.name} className="w-6 h-6 rounded-full object-cover border border-white/10" />
            ) : (
              <span className="w-6 h-6 rounded-full glass-panel flex items-center justify-center text-[0.6rem] text-[#e8e6e1]">
                {post.author.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <span className="text-[0.7rem] text-[#8a8884] truncate max-w-[80px]">{post.author.name}</span>
          </button>

          <div className="flex items-center gap-3 text-[#8a8884]">
            <span className="flex items-center gap-1 text-[0.65rem]">
              <Clock className="w-3 h-3" />
              {dateStr}
            </span>
            <span className="flex items-center gap-1 text-[0.65rem]">
              <BookOpen className="w-3 h-3" />
              {mins}m
            </span>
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

export function PremiumPostCardSkeleton() {
  return (
    <div className="glass-panel overflow-hidden">
      <div className="h-48 shimmer-skeleton" />
      <div className="p-5 space-y-3">
        <div className="h-4 shimmer-skeleton w-3/4 rounded" />
        <div className="h-3 shimmer-skeleton w-full rounded" />
        <div className="h-3 shimmer-skeleton w-5/6 rounded" />
        <div className="h-px bg-white/[0.04] my-3" />
        <div className="flex justify-between">
          <div className="h-3 shimmer-skeleton w-20 rounded" />
          <div className="h-3 shimmer-skeleton w-12 rounded" />
        </div>
      </div>
    </div>
  )
}
