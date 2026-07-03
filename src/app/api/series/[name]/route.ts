import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/auth'

/** Get all posts in a series, ordered by seriesOrder. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ name: string }> }) {
  await ensureSeed()
  const { name } = await ctx.params
  const decoded = decodeURIComponent(name)
  const posts = await db.post.findMany({
    where: { series: decoded },
    orderBy: [{ seriesOrder: 'asc' }, { createdAt: 'asc' }],
    select: {
      id: true,
      title: true,
      category: true,
      coverImage: true,
      seriesOrder: true,
      createdAt: true,
      author: { select: { id: true, name: true, avatarUrl: true } },
    },
  })
  return NextResponse.json({ series: decoded, posts })
}
