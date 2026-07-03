'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { useAuth, isAuthor } from '@/store/auth'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText } from '@/components/solari/FlapText'
import { DigitCounter } from '@/components/solari/DigitCounter'
import { toast } from 'sonner'
import { ArrowLeft, BarChart3, Heart, MessageSquare, Bookmark, Users, FileText, TrendingUp } from 'lucide-react'
import { dateBoard } from '@/lib/format'

type Stats = {
  totalPosts: number
  totalLikes: number
  totalComments: number
  totalBookmarks: number
  followers: number
}
type TopPost = {
  id: string
  title: string
  category: string
  coverImage: string | null
  createdAt: string
  likes: number
  comments: number
  bookmarks: number
  score: number
}

export function AuthorDashboardView() {
  const { navigate } = useRouter()
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [topPosts, setTopPosts] = useState<TopPost[]>([])
  const [categoryStats, setCategoryStats] = useState<Record<string, { posts: number; likes: number }>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthor(user)) {
      setLoading(false)
      return
    }
    let active = true
    ;(async () => {
      setLoading(true)
      try {
        const res = await api.authorStats()
        if (!active) return
        setStats(res.stats)
        setTopPosts(res.topPosts)
        setCategoryStats(res.categoryStats)
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Failed to load stats')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [user])

  if (!isAuthor(user)) {
    return (
      <DisplayPanel className="p-12 text-center">
        <p className="text-[#d97757] tracking-[0.2em] text-sm">ACCESS DENIED</p>
        <p className="text-amber-dim text-xs mt-2 tracking-widest">AUTHORS AND ADMINS ONLY</p>
        <FlapButton className="mt-4" onClick={() => navigate({ name: 'home' })}>
          <ArrowLeft className="w-4 h-4" /> RETURN
        </FlapButton>
      </DisplayPanel>
    )
  }

  const maxCatPosts = Math.max(...Object.values(categoryStats).map((c) => c.posts), 1)

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate({ name: 'home' })}
        className="flap-button !px-3 !py-2 text-[0.65rem] uppercase"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> ALL DEPARTURES
      </button>

      <div className="flex items-center gap-3">
        <StatusDot label="ENGAGEMENT REPORT" />
        <div className="flex-1 groove-divider" />
      </div>

      <h1 className="text-2xl sm:text-3xl text-[#f5c265] text-amber-glow tracking-wide flex items-center gap-3">
        <BarChart3 className="w-7 h-7" />
        <FlapText text="AUTHOR DASHBOARD" stagger={25} />
      </h1>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <DisplayPanel key={i} className="p-4 h-24 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <StatCard icon={<FileText className="w-5 h-5" />} label="Posts" value={stats?.totalPosts ?? 0} length={2} />
            <StatCard icon={<Heart className="w-5 h-5" />} label="Likes" value={stats?.totalLikes ?? 0} length={3} />
            <StatCard icon={<MessageSquare className="w-5 h-5" />} label="Comments" value={stats?.totalComments ?? 0} length={3} />
            <StatCard icon={<Bookmark className="w-5 h-5" />} label="Bookmarks" value={stats?.totalBookmarks ?? 0} length={3} />
            <StatCard icon={<Users className="w-5 h-5" />} label="Followers" value={stats?.followers ?? 0} length={2} />
          </div>

          <GrooveDivider />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top posts */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-4 h-4 text-[#f5c265] text-amber-glow" />
                <span className="text-[0.7rem] tracking-[0.25em] text-[#f5c265] text-amber-glow uppercase">TOP DEPARTURES</span>
                <div className="flex-1 groove-divider" />
              </div>
              {topPosts.length === 0 ? (
                <DisplayPanel className="p-6 text-center">
                  <p className="text-amber-dim text-xs tracking-[0.2em]">NO POSTS YET</p>
                </DisplayPanel>
              ) : (
                <div className="space-y-2">
                  {topPosts.map((p, i) => (
                    <button
                      key={p.id}
                      onClick={() => navigate({ name: 'post', id: p.id })}
                      className="post-card display-panel p-3 w-full text-left flex items-center gap-3 group"
                    >
                      <span className="digit-housing shrink-0 w-7 h-7 flex items-center justify-center text-[#f5c265] text-amber-glow text-xs">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h4 className="display-text text-xs leading-snug line-clamp-1 group-hover:text-[#f5c265]">{p.title}</h4>
                        <div className="flex items-center gap-3 mt-1 text-[0.6rem] text-amber-dim tracking-wider">
                          <span className="inline-flex items-center gap-1"><Heart className="w-2.5 h-2.5" />{p.likes}</span>
                          <span className="inline-flex items-center gap-1"><MessageSquare className="w-2.5 h-2.5" />{p.comments}</span>
                          <span className="inline-flex items-center gap-1"><Bookmark className="w-2.5 h-2.5" />{p.bookmarks}</span>
                          <span className="text-[#8a6a28]">{dateBoard(p.createdAt)}</span>
                        </div>
                      </div>
                      <span className={`category-tag cat-${p.category} !text-[0.5rem] !py-0 shrink-0`}>{p.category}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Category breakdown */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <BarChart3 className="w-4 h-4 text-[#f5c265] text-amber-glow" />
                <span className="text-[0.7rem] tracking-[0.25em] text-[#f5c265] text-amber-glow uppercase">BY CATEGORY</span>
                <div className="flex-1 groove-divider" />
              </div>
              {Object.keys(categoryStats).length === 0 ? (
                <DisplayPanel className="p-6 text-center">
                  <p className="text-amber-dim text-xs tracking-[0.2em]">NO DATA</p>
                </DisplayPanel>
              ) : (
                <DisplayPanel className="p-4 space-y-3">
                  {Object.entries(categoryStats)
                    .sort((a, b) => b[1].posts - a[1].posts)
                    .map(([cat, data]) => (
                      <div key={cat} className="flex items-center gap-3">
                        <span className={`category-tag cat-${cat} shrink-0 !text-[0.55rem]`}>{cat}</span>
                        <div className="flex-1 h-5 bg-[#0a0a0a] border border-[#2a2a2a] relative overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#8a6a28] to-[#e8a840] transition-all"
                            style={{ width: `${(data.posts / maxCatPosts) * 100}%`, boxShadow: '0 0 8px rgba(232,168,64,0.3)' }}
                          />
                        </div>
                        <span className="text-[0.65rem] text-[#e8a840] tabular-nums shrink-0 w-12 text-right">
                          {data.posts}P · {data.likes}L
                        </span>
                      </div>
                    ))}
                </DisplayPanel>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function StatCard({ icon, label, value, length }: { icon: React.ReactNode; label: string; value: number; length: number }) {
  return (
    <DisplayPanel className="p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-amber-dim">
        {icon}
        <span className="text-[0.55rem] tracking-[0.2em] uppercase">{label}</span>
      </div>
      <div className="text-lg">
        <DigitCounter value={value} length={length} />
      </div>
    </DisplayPanel>
  )
}
