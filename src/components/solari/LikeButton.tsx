'use client'

import { useState } from 'react'
import { api } from '@/lib/api/client'
import { useAuth } from '@/store/auth'
import { useRouter } from '@/store/router'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export function LikeButton({
  postId,
  initialLiked,
  initialCount,
  size = 'sm',
}: {
  postId: string
  initialLiked: boolean
  initialCount: number
  size?: 'sm' | 'md'
}) {
  const { user } = useAuth()
  const { navigate } = useRouter()
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [busy, setBusy] = useState(false)

  const handle = async (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (!user) {
      toast.error('Log in to endorse departures')
      navigate({ name: 'login' })
      return
    }
    setBusy(true)
    // optimistic
    const prevLiked = liked
    const prevCount = count
    setLiked(!liked)
    setCount(c => c + (liked ? -1 : 1))
    try {
      const res = await api.toggleLike(postId)
      setLiked(res.liked)
      setCount(res.count)
    } catch {
      setLiked(prevLiked)
      setCount(prevCount)
      toast.error('Could not update endorsement')
    } finally {
      setBusy(false)
    }
  }

  const sz = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'

  return (
    <button
      onClick={handle}
      disabled={busy}
      aria-label={liked ? 'Unlike' : 'Like'}
      aria-pressed={liked}
      className={cn(
        'inline-flex items-center gap-1 transition-colors select-none',
        liked ? 'text-[#f5c265] text-amber-glow' : 'text-amber-dim hover:text-[#e8a840]',
        busy && 'opacity-50',
      )}
    >
      <Heart className={cn(sz, liked && 'fill-current')} />
      <span className="tabular-nums tracking-wider">{count}</span>
    </button>
  )
}
