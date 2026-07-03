'use client'

import { useEffect, useState, useCallback } from 'react'
import { api, type Post } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { PostCard, PostCardSkeleton, BoardRowLabel } from '@/components/solari/PostCard'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText, FlapScramble } from '@/components/solari/FlapText'
import { DigitCounter } from '@/components/solari/DigitCounter'
import { Bookmark, ChevronDown, Loader2, ArrowLeft, Download, FileJson, FileText } from 'lucide-react'
import { toast } from 'sonner'

const PAGE_SIZE = 6

export function BookmarksView() {
  const { navigate } = useRouter()
  const [posts, setPosts] = useState<Post[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  const load = useCallback(async (p: number) => {
    if (p === 1) setLoading(true)
    else setLoadingMore(true)
    try {
      const res = await api.listBookmarks({ page: p, limit: PAGE_SIZE })
      setPosts((prev) => (p === 1 ? res.posts : [...prev, ...res.posts]))
      setTotal(res.total)
      setHasMore(res.hasMore)
      setPage(p)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    load(1)
  }, [load])

  const exportMarkdown = () => {
    if (posts.length === 0) { toast.error('No bookmarks to export'); return }
    const md = posts.map((p, i) =>
      `## ${i + 1}. ${p.title}\n\n` +
      `**Category:** ${p.category}  \n` +
      `**Author:** ${p.author.name}  \n` +
      `**Saved:** ${new Date().toLocaleDateString()}  \n` +
      `**Link:** ${window.location.origin}/?post=${p.id}\n\n` +
      `---\n`
    ).join('\n')
    const header = `# BlogSpace — Saved Departures\n\nExported ${new Date().toISOString().split('T')[0]} · ${posts.length} entries\n\n---\n\n`
    download(header + md, 'blogspace-bookmarks.md', 'text/markdown')
    toast.success('Exported as Markdown')
  }

  const exportJSON = () => {
    if (posts.length === 0) { toast.error('No bookmarks to export'); return }
    const data = JSON.stringify({
      exportedAt: new Date().toISOString(),
      count: posts.length,
      bookmarks: posts.map((p) => ({
        id: p.id, title: p.title, category: p.category, tags: p.tags,
        author: p.author.name, authorId: p.author.id, createdAt: p.createdAt,
        link: `${window.location.origin}/?post=${p.id}`,
      })),
    }, null, 2)
    download(data, 'blogspace-bookmarks.json', 'application/json')
    toast.success('Exported as JSON')
  }

  const download = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate({ name: 'home' })}
        className="flap-button !px-3 !py-2 text-[0.65rem] uppercase"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> ALL DEPARTURES
      </button>

      {/* Header */}
      <DisplayPanel glow className="px-5 py-8 sm:px-8 sm:py-10 crt-scanlines crt-vignette">
        <div className="relative z-10 text-center">
          <div className="inline-flex digit-housing items-center justify-center w-14 h-14 mb-3">
            <Bookmark className="w-7 h-7 text-[#e8a840] text-amber-glow fill-current" />
          </div>
          <h1 className="text-2xl sm:text-4xl text-[#f5c265] text-amber-glow tracking-wide">
            <FlapText text="SAVED DEPARTURES" stagger={30} />
          </h1>
          <p className="text-amber-dim text-[0.65rem] tracking-[0.25em] uppercase mt-3">
            <FlapScramble text="YOUR PERSONAL READING LIST" duration={1100} />
          </p>
          <div className="flex justify-center mt-5">
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[0.6rem] tracking-[0.25em] text-amber-dim uppercase">Bookmarked</span>
              <DigitCounter value={total} length={2} />
            </div>
          </div>
          <div className="flex justify-center gap-3 mt-5 flex-wrap">
            <FlapButton size="sm" variant="accent" onClick={exportMarkdown} disabled={posts.length === 0}>
              <FileText className="w-3.5 h-3.5" />
              EXPORT MD
            </FlapButton>
            <FlapButton size="sm" onClick={exportJSON} disabled={posts.length === 0}>
              <FileJson className="w-3.5 h-3.5" />
              EXPORT JSON
            </FlapButton>
          </div>
        </div>
      </DisplayPanel>

      <GrooveDivider />

      {/* List */}
      <div>
        <BoardRowLabel
          label="SAVED ENTRIES"
          value={loading ? 'LOADING...' : `${total} ENTRIES`}
        />
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: Math.min(total, 6) || 3 }).map((_, i) => (
              <PostCardSkeleton key={i} />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <DisplayPanel className="p-12 text-center">
            <p className="text-[#8a6a28] tracking-[0.2em] text-sm">
              <FlapScramble text="NO SAVED DEPARTURES" duration={900} />
            </p>
            <p className="text-amber-dim text-xs mt-2 tracking-widest">
              BOOKMARK POSTS TO BUILD YOUR READING LIST
            </p>
            <FlapButton className="mt-5" variant="accent" onClick={() => navigate({ name: 'home' })}>
              BROWSE DEPARTURES
            </FlapButton>
          </DisplayPanel>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {posts.map((p, i) => (
                <PostCard key={p.id} post={p} index={i} />
              ))}
            </div>
            {hasMore && (
              <div className="flex justify-center mt-8">
                <FlapButton size="lg" variant="accent" onClick={() => load(page + 1)} disabled={loadingMore}>
                  {loadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> LOADING...
                    </>
                  ) : (
                    <>
                      LOAD MORE <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </FlapButton>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
