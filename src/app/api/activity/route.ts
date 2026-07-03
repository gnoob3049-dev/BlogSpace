import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/auth'

type Activity = {
  id: string
  type: 'post' | 'comment' | 'like' | 'follow' | 'bookmark'
  user: { id: string; name: string; avatarUrl: string | null }
  target?: { id: string; title?: string; name?: string }
  createdAt: string
}

/** Live activity feed — recent posts, comments, likes, follows, bookmarks. */
export async function GET(req: Request) {
  await ensureSeed()
  const { searchParams } = new URL(req.url)
  const limit = Math.min(30, Math.max(5, Number(searchParams.get('limit') ?? '15')))

  const [posts, comments, likes, follows, bookmarks] = await Promise.all([
    db.post.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, createdAt: true, authorId: true,
        author: { select: { id: true, name: true, avatarUrl: true } } },
    }),
    db.comment.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: { id: true, text: true, createdAt: true, postId: true, authorId: true,
        author: { select: { id: true, name: true, avatarUrl: true } },
        post: { select: { id: true, title: true } } },
    }),
    db.like.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: { id: true, createdAt: true, postId: true, userId: true,
        user: { select: { id: true, name: true, avatarUrl: true } },
        post: { select: { id: true, title: true } } },
    }),
    db.follow.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: { id: true, createdAt: true, followerId: true, followingId: true,
        follower: { select: { id: true, name: true, avatarUrl: true } },
        following: { select: { id: true, name: true, avatarUrl: true } } },
    }),
    db.bookmark.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: { id: true, createdAt: true, postId: true, userId: true,
        user: { select: { id: true, name: true, avatarUrl: true } },
        post: { select: { id: true, title: true } } },
    }),
  ])

  const activities: Activity[] = [
    ...posts.map((p) => ({
      id: `post-${p.id}`, type: 'post' as const, createdAt: p.createdAt.toISOString(),
      user: { id: p.author.id, name: p.author.name, avatarUrl: p.author.avatarUrl },
      target: { id: p.id, title: p.title },
    })),
    ...comments.map((c) => ({
      id: `comment-${c.id}`, type: 'comment' as const, createdAt: c.createdAt.toISOString(),
      user: { id: c.author.id, name: c.author.name, avatarUrl: c.author.avatarUrl },
      target: { id: c.post.id, title: c.post.title },
    })),
    ...likes.map((l) => ({
      id: `like-${l.id}`, type: 'like' as const, createdAt: l.createdAt.toISOString(),
      user: { id: l.user.id, name: l.user.name, avatarUrl: l.user.avatarUrl },
      target: { id: l.post.id, title: l.post.title },
    })),
    ...follows.map((f) => ({
      id: `follow-${f.id}`, type: 'follow' as const, createdAt: f.createdAt.toISOString(),
      user: { id: f.follower.id, name: f.follower.name, avatarUrl: f.follower.avatarUrl },
      target: { id: f.following.id, name: f.following.name },
    })),
    ...bookmarks.map((b) => ({
      id: `bookmark-${b.id}`, type: 'bookmark' as const, createdAt: b.createdAt.toISOString(),
      user: { id: b.user.id, name: b.user.name, avatarUrl: b.user.avatarUrl },
      target: { id: b.post.id, title: b.post.title },
    })),
  ]

  activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  const sliced = activities.slice(0, limit)

  return NextResponse.json({ activities: sliced })
}
