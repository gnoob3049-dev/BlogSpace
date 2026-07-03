'use client'

import { useState } from 'react'
import { api } from '@/lib/api/client'
import { useAuth } from '@/store/auth'
import { useRouter } from '@/store/router'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export function BookmarkButton({
  postId,
  initialBookmarked,
  size = 'sm',
}: {
  postId: string
  initialBookmarked: boolean
  size?: 'sm' | 'md'
}) {
  const { user } = useAuth()
  const { navigate } = useRouter()
  const [bookmarked, setBookmarked] = useState(initialBookmarked)
  const [busy, setBusy] = useState(false)

  const handle = async (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (!user) {
      toast.error('Log in to save departures')
      navigate({ name: 'login' })
      return
    }
    setBusy(true)
    const prev = bookmarked
    setBookmarked(!bookmarked)
    try {
      const res = await api.toggleBookmark(postId)
      setBookmarked(res.bookmarked)
      toast.success(res.bookmarked ? 'Saved to reading list' : 'Removed from reading list')
    } catch {
      setBookmarked(prev)
      toast.error('Could not update bookmark')
    } finally {
      setBusy(false)
    }
  }

  const sz = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'

  return (
    <button
      onClick={handle}
      disabled={busy}
      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark'}
      aria-pressed={bookmarked}
      title={bookmarked ? 'Remove from reading list' : 'Save to reading list'}
      className={cn(
        'inline-flex items-center gap-1.5 transition-colors select-none',
        bookmarked ? 'text-[#f5c265] text-amber-glow' : 'text-amber-dim hover:text-[#e8a840]',
        busy && 'opacity-50',
      )}
    >
      {bookmarked ? <BookmarkCheck className={sz + ' fill-current'} /> : <Bookmark className={sz} />}
      {size === 'md' && (
        <span className="text-[0.7rem] tracking-widest uppercase">{bookmarked ? 'SAVED' : 'SAVE'}</span>
      )}
    </button>
  )
}
