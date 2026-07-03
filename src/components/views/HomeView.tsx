'use client'

import { useEffect, useState, useCallback } from 'react'
import { api, type Post } from '@/lib/api/client'
import { PostCard, PostCardSkeleton, BoardRowLabel } from '@/components/solari/PostCard'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText, FlapScramble } from '@/components/solari/FlapText'
import { DigitCounter } from '@/components/solari/DigitCounter'
import { FeaturedBoard } from '@/components/solari/FeaturedBoard'
import { RecentlyViewed } from '@/components/solari/RecentlyViewed'
import { WordOfTheDay } from '@/components/solari/WordOfTheDay'
import { ActivityFeed } from '@/components/solari/ActivityFeed'
import { TrendingWidget } from '@/components/solari/TrendingWidget'
import { StreakBadge } from '@/components/solari/StreakBadge'
import { useRecentlyViewed } from '@/hooks/use-recently-viewed'
import { SolariInput } from '@/components/solari/Inputs'
import { Search, ChevronDown, Loader2, ArrowDownWideNarrow, Heart, MessageSquare, Clock } from 'lucide-react'

const CATEGORIES = ['All', 'Tech', 'Lifestyle', 'Education', 'Design', 'Travel']
const PAGE_SIZE = 6
type SortMode = 'newest' | 'liked' | 'commented'
const SORTS: { id: SortMode; label: string; icon: React.ReactNode }[] = [
  { id: 'newest', label: 'NEWEST', icon: <Clock className="w-3 h-3" /> },
  { id: 'liked', label: 'MOST LIKED', icon: <Heart className="w-3 h-3" /> },
  { id: 'commented', label: 'MOST NOTED', icon: <MessageSquare className="w-3 h-3" /> },
]

export function HomeView() {
  const [posts, setPosts] = useState<Post[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState<SortMode>('newest')
  const [authors, setAuthors] = useState(0)
  const [tags, setTags] = useState<{ name: string; count: number }[]>([])
  const [activeTag, setActiveTag] = useState('')
  const { recent, clearRecent } = useRecentlyViewed()

  const loadPosts = useCallback(async (p: number, reset = false) => {
    if (p === 1) setLoading(true)
    else setLoadingMore(true)
    try {
      const res = await api.listPosts({
        page: p,
        limit: PAGE_SIZE,
        search: search || undefined,
        category: category === 'All' ? undefined : category,
        tag: activeTag || undefined,
        sort,
      })
      setPosts((prev) => (reset || p === 1 ? res.posts : [...prev, ...res.posts]))
      setTotal(res.total)
      setHasMore(res.hasMore)
      setPage(p)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [search, category, sort, activeTag])

  useEffect(() => {
    const t = setTimeout(() => loadPosts(1, true), 200)
    return () => clearTimeout(t)
  }, [loadPosts])

  // fetch author count for the hero stat
  useEffect(() => {
    fetch('/api/admin/users', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.users) setAuthors(d.users.filter((u: { role: string }) => u.role === 'author').length)
      })
      .catch(() => {})
  }, [])

  // fetch tags
  useEffect(() => {
    api.listTags().then((r) => setTags(r.tags)).catch(() => {})
  }, [])

  return (
    <div className="space-y-8">
      {/* HERO — the departure board */}
      <DisplayPanel glow className="px-5 py-8 sm:px-8 sm:py-12 crt-scanlines crt-vignette">
        <div className="relative z-10">
          <div className="flex items-center justify-center gap-3 mb-5">
            <StatusDot label="NOW BOARDING" />
          </div>
          <h1 className="text-center text-3xl sm:text-5xl md:text-6xl font-mono text-[#f5c265] text-amber-glow tracking-[0.15em] leading-tight">
            <FlapText text="DEPARTURES" stagger={70} />
          </h1>
          <p className="text-center mt-4 text-[#8a6a28] text-xs sm:text-sm tracking-[0.2em] uppercase">
            <FlapScramble text="STORIES · LEAVING · DAILY" duration={1400} />
          </p>

          {/* Stats row — digit housings */}
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 mt-8">
            <StatBlock label="Posts" value={<DigitCounter value={total} length={3} />} />
            <StatBlock label="Authors" value={<DigitCounter value={Math.max(authors, 3)} length={2} />} />
            <StatBlock label="Gate" value={<span className="digit-housing inline-flex items-center justify-center w-[2.4em] h-[1.4em] text-[#f5c265] text-amber-glow text-lg">3</span>} />
          </div>

          {/* Reading streak badge */}
          <div className="flex justify-center mt-6">
            <StreakBadge />
          </div>
        </div>
      </DisplayPanel>

      <GrooveDivider />

      {/* WORD OF THE DAY — transit vocabulary tile */}
      <WordOfTheDay />

      {/* FEATURED DEPARTURES — trending strip */}
      <FeaturedBoard />

      {/* POPULAR THIS WEEK — trending widget */}
      <TrendingWidget />

      {/* RECENTLY VIEWED — history trail */}
      <RecentlyViewed posts={recent} onClear={clearRecent} />

      {/* SEARCH + FILTER BAR */}
      <div className="display-panel p-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-dim" />
            <SolariInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="SEARCH BY TITLE..."
              className="pl-9"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`flap-button !px-3 !py-2 text-[0.6rem] uppercase tracking-widest ${
                  category === c ? '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]' : ''
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        {/* Sort row */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#2a2a2a]">
          <ArrowDownWideNarrow className="w-3.5 h-3.5 text-amber-dim shrink-0" />
          <span className="text-[0.55rem] tracking-[0.25em] text-amber-dim uppercase shrink-0">SORT BY</span>
          <div className="flex gap-1.5 flex-wrap">
            {SORTS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSort(s.id)}
                className={`flap-button !px-2.5 !py-1.5 text-[0.55rem] uppercase tracking-widest inline-flex items-center gap-1 ${
                  sort === s.id ? '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]' : ''
                }`}
              >
                {s.icon}
                {s.label}
              </button>
            ))}
          </div>
        </div>
        {/* Tag cloud */}
        {tags.length > 0 && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#2a2a2a] flex-wrap">
            <span className="text-[0.55rem] tracking-[0.25em] text-amber-dim uppercase shrink-0">TAGS</span>
            <button
              onClick={() => setActiveTag('')}
              className={`flap-button !px-2 !py-1 text-[0.55rem] uppercase tracking-widest ${
                !activeTag ? '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]' : ''
              }`}
            >
              ALL
            </button>
            {tags.slice(0, 12).map((t) => (
              <button
                key={t.name}
                onClick={() => setActiveTag(activeTag === t.name ? '' : t.name)}
                className={`flap-button !px-2 !py-1 text-[0.55rem] uppercase tracking-widest inline-flex items-center gap-1 ${
                  activeTag === t.name ? '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]' : ''
                }`}
              >
                {t.name}
                <span className="text-amber-dim text-[0.5rem]">{t.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div>
        <BoardRowLabel
          label={sort === 'newest' ? 'RECENT DEPARTURES' : sort === 'liked' ? 'TOP ENDORSED' : 'MOST NOTED'}
          value={loading ? 'LOADING...' : `${total} ENTRIES`}
        />
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <PostCardSkeleton key={i} />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <DisplayPanel className="p-12 text-center">
            <p className="text-[#8a6a28] tracking-[0.2em] text-sm">
              <FlapScramble text="NO DEPARTURES FOUND" duration={900} />
            </p>
            <p className="text-amber-dim text-xs mt-2 tracking-widest">
              TRY A DIFFERENT SEARCH OR CATEGORY
            </p>
          </DisplayPanel>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {posts.map((p, i) => (
                <PostCard key={p.id} post={p} index={i} searchQuery={search} />
              ))}
            </div>

            {/* LOAD MORE */}
            {hasMore && (
              <div className="flex justify-center mt-8">
                <FlapButton
                  size="lg"
                  variant="accent"
                  className="flap-press"
                  onClick={() => loadPosts(page + 1)}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      LOADING...
                    </>
                  ) : (
                    <>
                      LOAD MORE
                      <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </FlapButton>
              </div>
            )}
            {!hasMore && posts.length > 0 && (
              <div className="flex justify-center mt-8">
                <div className="flex items-center gap-3 text-amber-dim text-[0.65rem] tracking-[0.25em] uppercase">
                  <span>END OF DEPARTURES</span>
                  <StatusDot label="FINAL" />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* NOW BOARDING — live activity feed */}
      <ActivityFeed />
    </div>
  )
}

function StatBlock({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="text-[0.6rem] tracking-[0.25em] text-amber-dim uppercase">{label}</div>
      {value}
    </div>
  )
}
