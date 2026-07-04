'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { api, type Post } from '@/lib/api/client'
import { PremiumPostCard, PremiumPostCardSkeleton } from '@/components/premium/PremiumPostCard'
import { GlassPanel } from '@/components/premium/GlassPanel'
import { TextReveal, RevealOnScroll } from '@/components/premium/TextReveal'
import { MagneticButton } from '@/components/premium/Magnetic'
import { FeaturedBoard } from '@/components/solari/FeaturedBoard'
import { ActivityFeed } from '@/components/solari/ActivityFeed'
import { TrendingWidget } from '@/components/solari/TrendingWidget'
import { WordOfTheDay } from '@/components/solari/WordOfTheDay'
import { StreakBadge } from '@/components/solari/StreakBadge'
import { RecentlyViewed } from '@/components/solari/RecentlyViewed'
import { useRecentlyViewed } from '@/hooks/use-recently-viewed'
import { Search, ChevronDown, Loader2, ArrowDownWideNarrow, Heart, MessageSquare, Clock, Sparkles } from 'lucide-react'

const CATEGORIES = ['All', 'Tech', 'Lifestyle', 'Education', 'Design', 'Travel']
const PAGE_SIZE = 6
type SortMode = 'newest' | 'liked' | 'commented'
const SORTS: { id: SortMode; label: string; icon: React.ReactNode }[] = [
  { id: 'newest', label: 'Newest', icon: <Clock className="w-3 h-3" /> },
  { id: 'liked', label: 'Most Liked', icon: <Heart className="w-3 h-3" /> },
  { id: 'commented', label: 'Most Noted', icon: <MessageSquare className="w-3 h-3" /> },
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
  const [tags, setTags] = useState<{ name: string; count: number }[]>([])
  const [activeTag, setActiveTag] = useState('')
  const [authors, setAuthors] = useState(0)
  const { recent, clearRecent } = useRecentlyViewed()
  const heroRef = useRef<HTMLDivElement>(null)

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

  useEffect(() => {
    fetch('/api/admin/users', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.users) setAuthors(d.users.filter((u: { role: string }) => u.role === 'author').length) })
      .catch(() => {})
  }, [])

  useEffect(() => {
    api.listTags().then((r) => setTags(r.tags)).catch(() => {})
  }, [])

  // Parallax on hero
  useEffect(() => {
    const onScroll = () => {
      const el = heroRef.current
      if (!el) return
      const scrolled = window.scrollY
      if (scrolled < 600) {
        el.style.transform = `translateY(${scrolled * 0.3}px)`
        el.style.opacity = String(Math.max(0, 1 - scrolled / 500))
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div>
      {/* HERO — oversized dramatic typography */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden px-4">
        <div ref={heroRef} className="parallax relative z-10 text-center max-w-5xl">
          <RevealOnScroll>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel mb-8">
              <Sparkles className="w-3.5 h-3.5 text-[#6ee7b7]" />
              <span className="text-[0.65rem] tracking-[0.2em] uppercase text-[#8a8884]">Now Boarding</span>
              <span className="w-1 h-1 rounded-full bg-[#6ee7b7] pulse-glow" />
            </div>
          </RevealOnScroll>

          <h1 className="text-[clamp(3rem,10vw,7rem)] font-bold tracking-[-0.04em] leading-[0.95] text-[#e8e6e1] mb-6">
            <TextReveal text="Stories" stagger={80} />
            <br />
            <TextReveal text="leaving daily" stagger={60} className="text-[#8a8884]" />
          </h1>

          <RevealOnScroll delay={300}>
            <p className="text-[#8a8884] text-base sm:text-lg max-w-xl mx-auto leading-relaxed mb-10">
              A spatial publishing platform where ideas depart on schedule. Read, write, and explore in a dark, immersive interface.
            </p>
          </RevealOnScroll>

          <RevealOnScroll delay={400}>
            <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
              <MagneticButton variant="accent" onClick={() => document.getElementById('posts-grid')?.scrollIntoView({ behavior: 'smooth' })}>
                Explore Stories
              </MagneticButton>
              <MagneticButton variant="ghost" onClick={() => {
                const el = document.querySelector('input[placeholder*="SEARCH"]') as HTMLInputElement
                el?.focus()
              }}>
                Search
              </MagneticButton>
            </div>
          </RevealOnScroll>

          {/* Stats */}
          <RevealOnScroll delay={500}>
            <div className="flex items-center justify-center gap-8 sm:gap-12">
              <StatBlock value={total} label="Stories" />
              <div className="w-px h-12 bg-white/[0.06]" />
              <StatBlock value={Math.max(authors, 3)} label="Authors" />
              <div className="w-px h-12 bg-white/[0.06]" />
              <StatBlock value={6} label="Categories" />
            </div>
          </RevealOnScroll>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
          <div className="flex flex-col items-center gap-2 text-[#8a8884]">
            <span className="text-[0.55rem] tracking-[0.2em] uppercase">Scroll</span>
            <div className="w-px h-12 bg-gradient-to-b from-[#6ee7b7]/40 to-transparent" />
          </div>
        </div>
      </section>

      {/* Streak + Word of Day */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-8">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <StreakBadge />
        </div>
      </section>

      {/* Featured */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-8">
        <FeaturedBoard />
      </section>

      {/* Trending */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-8">
        <TrendingWidget />
      </section>

      {/* Word of Day */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-8">
        <WordOfTheDay />
      </section>

      {/* Recently Viewed */}
      {recent.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-8">
          <RecentlyViewed posts={recent} onClear={clearRecent} />
        </section>
      )}

      {/* Search + Filter Bar */}
      <section id="posts-grid" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-8 scroll-mt-20">
        <RevealOnScroll>
          <div className="mb-8">
            <span className="eyebrow">All Stories</span>
            <h2 className="section-heading mt-2">
              <TextReveal text="Departures" stagger={40} />
            </h2>
          </div>
        </RevealOnScroll>

        <GlassPanel className="p-5 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a8884]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stories..."
                className="premium-input pl-11"
              />
            </div>
            <div className="flex gap-2 flex-wrap items-center">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`px-3 py-2 text-[0.7rem] font-medium tracking-wide uppercase rounded-full transition-all duration-300 border ${
                    category === c
                      ? 'bg-white/8 border-white/15 text-[#e8e6e1]'
                      : 'bg-transparent border-white/[0.06] text-[#8a8884] hover:text-[#e8e6e1] hover:border-white/10'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Sort + Tags */}
          <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-white/[0.04]">
            <div className="flex items-center gap-2">
              <ArrowDownWideNarrow className="w-3.5 h-3.5 text-[#8a8884]" />
              <span className="text-[0.6rem] tracking-[0.15em] uppercase text-[#8a8884]">Sort</span>
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSort(s.id)}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-wide rounded-full transition-all border ${
                    sort === s.id
                      ? 'bg-white/8 border-white/15 text-[#e8e6e1]'
                      : 'border-transparent text-[#8a8884] hover:text-[#e8e6e1]'
                  }`}
                >
                  {s.icon}
                  {s.label}
                </button>
              ))}
            </div>
            {tags.length > 0 && (
              <>
                <div className="w-px h-5 bg-white/[0.06]" />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[0.6rem] tracking-[0.15em] uppercase text-[#8a8884]">Tags</span>
                  <button
                    onClick={() => setActiveTag('')}
                    className={`px-2 py-0.5 text-[0.6rem] uppercase tracking-wide rounded-full transition-all border ${
                      !activeTag ? 'bg-white/8 border-white/15 text-[#e8e6e1]' : 'border-transparent text-[#8a8884] hover:text-[#e8e6e1]'
                    }`}
                  >
                    All
                  </button>
                  {tags.slice(0, 8).map((t) => (
                    <button
                      key={t.name}
                      onClick={() => setActiveTag(activeTag === t.name ? '' : t.name)}
                      className={`flex items-center gap-1 px-2 py-0.5 text-[0.6rem] uppercase tracking-wide rounded-full transition-all border ${
                        activeTag === t.name ? 'bg-white/8 border-white/15 text-[#e8e6e1]' : 'border-transparent text-[#8a8884] hover:text-[#e8e6e1]'
                      }`}
                    >
                      {t.name}
                      <span className="opacity-50">{t.count}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </GlassPanel>

        {/* Post Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <PremiumPostCardSkeleton key={i} />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <GlassPanel className="p-16 text-center">
            <p className="text-[#8a8884] text-sm tracking-wide">No stories found.</p>
            <p className="text-[#5a5854] text-xs mt-2">Try a different search or category.</p>
          </GlassPanel>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((p, i) => (
                <PremiumPostCard key={p.id} post={p} index={i} searchQuery={search} />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center mt-12">
                <MagneticButton
                  variant="accent"
                  onClick={() => loadPosts(page + 1)}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Loading...</>
                  ) : (
                    <>Load More <ChevronDown className="w-4 h-4" /></>
                  )}
                </MagneticButton>
              </div>
            )}
            {!hasMore && posts.length > 0 && (
              <div className="flex justify-center mt-12">
                <div className="flex items-center gap-2 text-[#8a8884] text-[0.7rem] tracking-wide uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6ee7b7] pulse-glow" />
                  End of departures
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Activity Feed */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-8">
        <ActivityFeed />
      </section>
    </div>
  )
}

function StatBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-2xl sm:text-3xl font-semibold text-[#e8e6e1] tabular-nums tracking-tight">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-[0.55rem] tracking-[0.2em] uppercase text-[#8a8884]">{label}</span>
    </div>
  )
}
