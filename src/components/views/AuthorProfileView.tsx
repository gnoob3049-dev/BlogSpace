'use client'

import { useEffect, useState } from 'react'
import { api, type Post, type SessionUser } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText, FlapScramble } from '@/components/solari/FlapText'
import { PostCard } from '@/components/solari/PostCard'
import { DigitCounter } from '@/components/solari/DigitCounter'
import { FollowButton } from '@/components/solari/FollowButton'
import { ArrowLeft, Users } from 'lucide-react'
import { dateLong } from '@/lib/format'

export function AuthorProfileView({ id }: { id: string }) {
  const { navigate } = useRouter()
  const [author, setAuthor] = useState<SessionUser | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      setLoading(true)
      try {
        const res = await api.postsByAuthor(id)
        if (!active) return
        setAuthor(res.author)
        setPosts(res.posts)
      } catch {
        if (active) setAuthor(null)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <DisplayPanel className="p-12">
        <div className="h-24 w-24 bg-[#1f1f1f] rounded-full animate-pulse mx-auto" />
        <div className="h-6 bg-[#1f1f1f] w-48 animate-pulse mt-4 mx-auto" />
      </DisplayPanel>
    )
  }

  if (!author) {
    return (
      <DisplayPanel className="p-12 text-center">
        <p className="text-[#d97757] tracking-[0.2em] text-sm">CONDUCTOR NOT FOUND</p>
        <FlapButton className="mt-4" onClick={() => navigate({ name: 'home' })}>
          <ArrowLeft className="w-4 h-4" /> RETURN
        </FlapButton>
      </DisplayPanel>
    )
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate({ name: 'home' })}
        className="flap-button !px-3 !py-2 text-[0.65rem] uppercase"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> ALL DEPARTURES
      </button>

      {/* Profile header */}
      <DisplayPanel glow className="p-6 sm:p-10 text-center">
        <div className="relative z-10 flex flex-col items-center gap-4">
          {author.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={author.avatarUrl}
              alt={author.name}
              className="w-24 h-24 sm:w-28 sm:h-28 solari-avatar object-cover"
            />
          ) : (
            <span className="w-24 h-24 digit-housing flex items-center justify-center text-3xl text-[#e8a840] text-amber-glow">
              {author.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <h1 className="text-2xl sm:text-3xl text-[#f5c265] text-amber-glow tracking-wide">
            <FlapText text={author.name} stagger={40} />
          </h1>
          <span className="category-tag">{author.role.toUpperCase()}</span>
          {author.bio && (
            <p className="text-[#c9a452] text-sm leading-relaxed max-w-xl">{author.bio}</p>
          )}
          <p className="text-amber-dim text-[0.65rem] tracking-[0.2em] uppercase">
            ON BOARD SINCE {dateLong(author.createdAt ?? new Date().toISOString())}
          </p>

          <GrooveDivider className="w-full max-w-md mt-2" />

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-2">
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[0.6rem] tracking-[0.25em] text-amber-dim uppercase">Posts</span>
              <DigitCounter value={(author as SessionUser & { postCount?: number }).postCount ?? posts.length} length={2} />
            </div>
            <div className="w-px h-10 bg-[#333]" />
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[0.6rem] tracking-[0.25em] text-amber-dim uppercase">Followers</span>
              <DigitCounter value={(author as SessionUser & { followerCount?: number }).followerCount ?? 0} length={2} />
            </div>
            <div className="w-px h-10 bg-[#333]" />
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[0.6rem] tracking-[0.25em] text-amber-dim uppercase">Role</span>
              <span className="digit-housing px-3 py-1 text-[#f5c265] text-xs tracking-widest text-amber-glow">
                {author.role.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Follow button */}
          <div className="mt-4">
            <FollowButton
              authorId={author.id}
              initialFollowing={!!(author as SessionUser & { following?: boolean }).following}
              initialFollowers={(author as SessionUser & { followerCount?: number }).followerCount ?? 0}
              authorName={author.name}
            />
          </div>
        </div>
      </DisplayPanel>

      {/* Posts by author */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <StatusDot label="PUBLISHED DEPARTURES" />
          <span className="text-[0.7rem] text-amber-dim tracking-widest">{posts.length} ENTRIES</span>
          <div className="flex-1 groove-divider" />
        </div>
        {posts.length === 0 ? (
          <DisplayPanel className="p-8 text-center">
            <p className="text-amber-dim text-xs tracking-[0.2em]">
              <FlapScramble text="NO DEPARTURES YET" duration={900} />
            </p>
          </DisplayPanel>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((p, i) => (
              <PostCard key={p.id} post={{ ...p, author: { id: author.id, name: author.name, avatarUrl: author.avatarUrl } }} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
