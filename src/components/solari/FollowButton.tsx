'use client'

import { useState } from 'react'
import { api } from '@/lib/api/client'
import { useAuth } from '@/store/auth'
import { useRouter } from '@/store/router'
import { FlapButton } from '@/components/solari/FlapButton'
import { UserPlus, UserCheck, Users } from 'lucide-react'
import { toast } from 'sonner'

export function FollowButton({
  authorId,
  initialFollowing,
  initialFollowers = 0,
  authorName,
}: {
  authorId: string
  initialFollowing: boolean
  initialFollowers?: number
  authorName?: string
}) {
  const { user } = useAuth()
  const { navigate } = useRouter()
  const [following, setFollowing] = useState(initialFollowing)
  const [followers, setFollowers] = useState(initialFollowers)
  const [busy, setBusy] = useState(false)

  // Don't show follow button on your own profile or if not logged in
  if (user?.id === authorId) {
    return (
      <div className="flex items-center gap-2 text-[0.65rem] text-amber-dim tracking-widest">
        <Users className="w-3.5 h-3.5" />
        <span className="tabular-nums">{followers}</span>
        <span className="uppercase">FOLLOWERS</span>
      </div>
    )
  }

  const handle = async () => {
    if (!user) {
      toast.error('Log in to follow authors')
      navigate({ name: 'login' })
      return
    }
    setBusy(true)
    const prev = following
    const prevCount = followers
    setFollowing(!following)
    setFollowers((c) => c + (following ? -1 : 1))
    try {
      const res = await api.toggleFollow(authorId)
      setFollowing(res.following)
      setFollowers(res.followers)
      toast.success(res.following ? `Following ${authorName ?? 'author'}` : `Unfollowed ${authorName ?? 'author'}`)
    } catch {
      setFollowing(prev)
      setFollowers(prevCount)
      toast.error('Could not update follow status')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 text-[0.65rem] text-amber-dim tracking-widest">
        <Users className="w-3.5 h-3.5" />
        <span className="tabular-nums">{followers}</span>
        <span className="uppercase">{followers === 1 ? 'FOLLOWER' : 'FOLLOWERS'}</span>
      </div>
      <FlapButton
        size="sm"
        variant={following ? 'default' : 'accent'}
        onClick={handle}
        disabled={busy}
      >
        {following ? (
          <>
            <UserCheck className="w-3.5 h-3.5" />
            FOLLOWING
          </>
        ) : (
          <>
            <UserPlus className="w-3.5 h-3.5" />
            FOLLOW
          </>
        )}
      </FlapButton>
    </div>
  )
}
