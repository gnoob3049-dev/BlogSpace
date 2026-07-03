'use client'

import { useEffect, useState, useCallback } from 'react'
import { api, type Post } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText, FlapScramble } from '@/components/solari/FlapText'
import { DigitCounter } from '@/components/solari/DigitCounter'
import { LikeButton } from '@/components/solari/LikeButton'
import { BookmarkButton } from '@/components/solari/BookmarkButton'
import { SolariInput } from '@/components/solari/Inputs'
import { Compass, Search, Heart, MessageSquare, Clock, BookOpen, ArrowRight, Loader2 } from 'lucide-react'
import { dateBoard, readingTime } from '@/lib/format'
import { cn } from '@/lib/utils'

const CATEGORIES = ['All', 'Tech', 'Lifestyle', 'Education', 'Design', 'Travel']
type SortMode = 'newest' | 'liked' | 'commented'

export function DiscoverView() {
  const { navigate } = useRouter()
  const [posts, setPosts] = useState<Post[]>([])
  const [tags, setTags] = useState<{ name: string; count: number }[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [tag, setTag] = useState('')
  const [sort, setSort] = useState<SortMode>('newest')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.listPosts({
        page: 1,
        limit: 24,
        search: search || undefined,
        category: category === 'All' ? undefined : category,
        tag: tag || undefined,
        sort,
      })
      setPosts(res.posts)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [search, category, tag, sort])

  useEffect(() => {
    const t = setTimeout(() => load(), 200)
    return () => clearTimeout(t)
  }, [load])

  useEffect(() => {
    api.listTags().then((r) => setTags(r.tags)).catch(() => {})
  }, [])

  return (
    <div className="space-y-6">
      {/* Hero */}
      <DisplayPanel glow className="px-5 py-8 sm:px-8 sm:py-10 crt-scanlines crt-vignette">
        <div className="relative z-10 text-center">
          <div className="inline-flex digit-housing items-center justify-center w-14 h-14 mb-3">
            <Compass className="w-7 h-7 text-[#e8a840] text-amber-glow" />
          </div>
          <h1 className="text-2xl sm:text-4xl text-[#f5c265] text-amber-glow tracking-wide">
            <FlapText text="DISCOVER" stagger={30} />
          </h1>
          <p className="text-amber-dim text-[0.65rem] tracking-[0.25em] uppercase mt-3">
            <FlapScramble text="EXPLORE ALL DEPARTURES · BY LINE · BY TAG · BY SIGNAL" duration={1300} />
          </p>
        </div>
      </DisplayPanel>

      <GrooveDivider />

      {/* Filters */}
      <DisplayPanel className="p-4 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-dim" />
          <SolariInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="SEARCH BY TITLE..."
            className="pl-9"
          />
        </div>
        {/* Categories */}
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#2a2a2a]">
          <span className="text-[0.55rem] tracking-[0.25em] text-amber-dim uppercase shrink-0">CATEGORY</span>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                'flap-button !px-2.5 !py-1.5 text-[0.55rem] uppercase tracking-widest',
                category === c && '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]',
              )}
            >
              {c}
            </button>
          ))}
        </div>
        {/* Sort */}
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#2a2a2a]">
          <span className="text-[0.55rem] tracking-[0.25em] text-amber-dim uppercase shrink-0">SORT</span>
          {([
            { id: 'newest', label: 'NEWEST' },
            { id: 'liked', label: 'MOST LIKED' },
            { id: 'commented', label: 'MOST NOTED' },
          ] as const).map((s) => (
            <button
              key={s.id}
              onClick={() => setSort(s.id)}
              className={cn(
                'flap-button !px-2.5 !py-1.5 text-[0.55rem] uppercase tracking-widest',
                sort === s.id && '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]',
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#2a2a2a]">
            <span className="text-[0.55rem] tracking-[0.25em] text-amber-dim uppercase shrink-0">TAGS</span>
            <button
              onClick={() => setTag('')}
              className={cn(
                'flap-button !px-2 !py-1 text-[0.55rem] uppercase tracking-widest',
                !tag && '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]',
              )}
            >
              ALL
            </button>
            {tags.map((t) => (
              <button
                key={t.name}
                onClick={() => setTag(tag === t.name ? '' : t.name)}
                className={cn(
                  'flap-button !px-2 !py-1 text-[0.55rem] uppercase tracking-widest inline-flex items-center gap-1',
                  tag === t.name && '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]',
                )}
              >
                {t.name}
                <span className="text-amber-dim text-[0.5rem]">{t.count}</span>
              </button>
            ))}
          </div>
        )}
      </DisplayPanel>

      {/* Results */}
      <div className="flex items-center gap-3">
        <StatusDot label={loading ? 'SEARCHING' : `${posts.length} FOUND`} />
        <div className="flex-1 groove-divider" />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-[#e8a840]" />
        </div>
      ) : posts.length === 0 ? (
        <DisplayPanel className="p-12 text-center">
          <p className="text-[#8a6a28] tracking-[0.2em] text-sm">
            <FlapScramble text="NO DEPARTURES MATCH" duration={900} />
          </p>
          <p className="text-amber-dim text-xs mt-2 tracking-widest">TRY DIFFERENT FILTERS</p>
        </DisplayPanel>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {posts.map((p, i) => (
            <DiscoverCard key={p.id} post={p} index={i} onOpen={(id) => navigate({ name: 'post', id })} onAuthor={(id) => navigate({ name: 'author', id })} />
          ))}
        </div>
      )}
    </div>
  )
}

function DiscoverCard({
  post,
  index,
  onOpen,
  onAuthor,
}: {
  post: Post
  index: number
  onOpen: (id: string) => void
  onAuthor: (id: string) => void
}) {
  const date = new Date(post.createdAt)
  const excerpt = post.content.replace(/[#>*`_~\-\[\]!]/g, '').replace(/\n+/g, ' ').slice(0, 100).trim()
  const likeCount = post.likeCount ?? post._count?.likes ?? 0
  const gateNum = (post.id.split('').reduce((s, c) => s + c.charCodeAt(0), 0) % 12) + 1

  return (
    <article
      className={`post-card display-panel cat-stripe cat-${post.category} cursor-pointer overflow-hidden flex flex-col`}
      style={{ animationDelay: `${index * 40}ms` }}
      onClick={() => onOpen(post.id)}
    >
      <div className="flex gap-3 p-3">
        {/* Thumbnail */}
        <div className="relative w-20 h-20 shrink-0 overflow-hidden border border-[#333] bg-[#0a0a0a]">
          {post.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.coverImage} alt={post.title} className="cover-img w-full h-full object-cover solari-avatar opacity-75" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-amber-dim text-[0.5rem] tracking-widest">NO IMG</div>
          )}
          <span className="absolute bottom-0.5 right-0.5 digit-housing px-1 py-0 text-[0.5rem] text-[#f5c265] tabular-nums">
            {String(gateNum).padStart(2, '0')}
          </span>
        </div>
        {/* Content */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className={`category-tag cat-${post.category} !text-[0.5rem] !py-0`}>{post.category}</span>
            <span className="text-[0.5rem] text-amber-dim tracking-wider inline-flex items-center gap-0.5">
              <BookOpen className="w-2.5 h-2.5" />
              {readingTime(post.content)}m
            </span>
          </div>
          <h3 className="display-text text-xs leading-snug line-clamp-2">{post.title}</h3>
          <p className="text-[#8a6a28] text-[0.65rem] leading-relaxed line-clamp-2 flex-1">{excerpt}…</p>
        </div>
      </div>
      <GrooveDivider />
      {/* Footer */}
      <div className="flex items-center justify-between gap-2 p-2.5">
        <button
          onClick={(e) => { e.stopPropagation(); onAuthor(post.author.id) }}
          className="flex items-center gap-1.5 hover:opacity-80 min-w-0"
        >
          {post.author.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.author.avatarUrl} alt={post.author.name} className="w-5 h-5 solari-avatar object-cover" />
          ) : (
            <span className="w-5 h-5 digit-housing flex items-center justify-center text-[0.5rem] text-[#e8a840]">
              {post.author.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="text-[0.6rem] text-[#e8a840] truncate max-w-[70px]">{post.author.name}</span>
        </button>
        <div className="flex items-center gap-2.5 text-[0.55rem] text-amber-dim tracking-wider shrink-0">
          <span className="inline-flex items-center gap-0.5">
            <Clock className="w-2.5 h-2.5" />
            {dateBoard(post.createdAt).split('·')[1]?.trim()}
          </span>
          <span onClick={(e) => e.stopPropagation()}>
            <LikeButton postId={post.id} initialLiked={!!post.liked} initialCount={likeCount} />
          </span>
          <span onClick={(e) => e.stopPropagation()}>
            <BookmarkButton postId={post.id} initialBookmarked={!!post.bookmarked} />
          </span>
        </div>
      </div>
    </article>
  )
}
