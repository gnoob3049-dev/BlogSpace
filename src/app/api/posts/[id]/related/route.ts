import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/auth'

/** Related posts — same category first, then fill with recent, excluding the current post. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureSeed()
  const { id } = await ctx.params
  const current = await db.post.findUnique({ where: { id }, select: { category: true } })
  if (!current) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }

  const [sameCategory, others] = await Promise.all([
    db.post.findMany({
      where: { id: { not: id }, category: current.category },
      orderBy: { createdAt: 'desc' },
      take: 3,
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { comments: true, likes: true } },
      },
    }),
    db.post.findMany({
      where: { id: { not: id }, category: { not: current.category } },
      orderBy: { createdAt: 'desc' },
      take: 3,
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { comments: true, likes: true } },
      },
    }),
  ])

  // prioritize same-category, fill with others, cap at 3
  const related = [...sameCategory, ...others].slice(0, 3).map((p) => ({
    ...p,
    likeCount: p._count.likes,
  }))

  return NextResponse.json({ posts: related })
}
