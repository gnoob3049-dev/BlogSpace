import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/auth'

export async function GET(_req: NextRequest, ctx: { params: Promise<{ userId: string }> }) {
  await ensureSeed()
  const { userId } = await ctx.params
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, avatarUrl: true, bio: true, role: true, createdAt: true },
  })
  if (!user) {
    return NextResponse.json({ error: 'Author not found' }, { status: 404 })
  }
  const posts = await db.post.findMany({
    where: { authorId: userId },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { comments: true } },
    },
  })
  return NextResponse.json({ author: user, posts })
}
