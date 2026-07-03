import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/auth'

/** Trending posts — highest engagement in the last 7 days. */
export async function GET() {
  await ensureSeed()
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  // Fetch posts from last 7 days with counts, plus all for fallback
  const recent = await db.post.findMany({
    where: { createdAt: { gte: weekAgo } },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true } },
      _count: { select: { comments: true, likes: true, bookmarks: true } },
    },
  })

  // If not enough recent posts, fall back to all posts
  let pool = recent
  if (recent.length < 3) {
    pool = await db.post.findMany({
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { comments: true, likes: true, bookmarks: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    })
  }

  const scored = pool
    .map((p) => ({
      ...p,
      likeCount: p._count.likes,
      score: p._count.likes * 3 + p._count.comments * 2 + p._count.bookmarks,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)

  return NextResponse.json({ posts: scored })
}
