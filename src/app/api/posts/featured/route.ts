import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/auth'

/** Featured = top 3 posts by (likes + comments) interaction, last 60 days preferred. */
export async function GET() {
  await ensureSeed()
  const posts = await db.post.findMany({
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, bio: true } },
      _count: { select: { comments: true, likes: true } },
    },
  })

  const scored = posts
    .map((p) => ({
      ...p,
      score: p._count.likes * 2 + p._count.comments,
    }))
    .sort((a, b) => b.score - a.score || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3)

  return NextResponse.json({ posts: scored })
}
