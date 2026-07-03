'use client'

import { useState } from 'react'
import { api } from '@/lib/api/client'
import { useAuth } from '@/store/auth'
import { useRouter } from '@/store/router'
import { toast } from 'sonner'
import { Smile } from 'lucide-react'
import { cn } from '@/lib/utils'

const REACTION_EMOJIS = ['👍', '❤️', '🔥', '🚂', '💡', '☕']

/**
 * CommentReactions — displays existing reactions on a comment and a picker
 * to add/remove reactions. Each emoji shows a count; clicking an emoji
 * you've reacted with removes it.
 */
export function CommentReactions({
  commentId,
  reactions,
  currentUserId,
}: {
  commentId: string
  reactions: { emoji: string; userId: string }[]
  currentUserId?: string
}) {
  const { user } = useAuth()
  const { navigate } = useRouter()
  const [localReactions, setLocalReactions] = useState(reactions)
  const [showPicker, setShowPicker] = useState(false)

  // group by emoji
  const grouped: Record<string, { count: number; reacted: boolean }> = {}
  for (const r of localReactions) {
    if (!grouped[r.emoji]) grouped[r.emoji] = { count: 0, reacted: false }
    grouped[r.emoji].count++
    if (r.userId === currentUserId) grouped[r.emoji].reacted = true
  }

  const toggle = async (emoji: string) => {
    if (!user) {
      toast.error('Log in to react')
      navigate({ name: 'login' })
      return
    }
    // optimistic
    const hasReacted = grouped[emoji]?.reacted
    if (hasReacted) {
      setLocalReactions((prev) => prev.filter((r) => !(r.emoji === emoji && r.userId === user.id)))
    } else {
      setLocalReactions((prev) => [...prev, { emoji, userId: user.id }])
    }
    setShowPicker(false)
    try {
      await api.toggleReaction(commentId, emoji)
    } catch {
      // revert on error
      setLocalReactions(localReactions)
      toast.error('Could not update reaction')
    }
  }

  const activeEmojis = Object.keys(grouped)

  return (
    <div className="flex items-center gap-1.5 flex-wrap mt-1.5 relative">
      {/* Existing reactions */}
      {activeEmojis.map((emoji) => (
        <button
          key={emoji}
          onClick={() => toggle(emoji)}
          className={cn(
            'inline-flex items-center gap-1 px-1.5 py-0.5 border text-[0.6rem] tabular-nums transition-colors',
            grouped[emoji].reacted
              ? 'border-[#5a4a20] bg-[#241d0a] text-[#f5c265]'
              : 'border-[#2a2a2a] text-[#c9a452] hover:border-[#4a3a16]',
          )}
        >
          <span>{emoji}</span>
          <span className="text-[0.55rem]">{grouped[emoji].count}</span>
        </button>
      ))}

      {/* Add reaction button */}
      <button
        onClick={() => setShowPicker((s) => !s)}
        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 border border-[#2a2a2a] text-amber-dim hover:text-[#e8a840] hover:border-[#4a3a16] transition-colors text-[0.6rem]"
        aria-label="Add reaction"
      >
        <Smile className="w-3 h-3" />
      </button>

      {/* Emoji picker */}
      {showPicker && (
        <div className="absolute z-20 top-full left-0 mt-1 display-panel !bg-[#0a0a0a] py-1.5 px-1 flex items-center gap-0.5">
          {REACTION_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => toggle(emoji)}
              className="w-7 h-7 flex items-center justify-center text-base hover:bg-[#241d0a] rounded transition-colors"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
