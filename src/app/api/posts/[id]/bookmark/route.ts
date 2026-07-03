import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'

/** Toggle bookmark on a post. Auth required. */
export async function POST(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  const { id } = await ctx.params
  const post = await db.post.findUnique({ where: { id } })
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }

  const existing = await db.bookmark.findUnique({
    where: { postId_userId: { postId: id, userId: session.id } },
  })

  if (existing) {
    await db.bookmark.delete({ where: { id: existing.id } })
    return NextResponse.json({ bookmarked: false })
  } else {
    await db.bookmark.create({ data: { postId: id, userId: session.id } })
    return NextResponse.json({ bookmarked: true }, { status: 201 })
  }
}
