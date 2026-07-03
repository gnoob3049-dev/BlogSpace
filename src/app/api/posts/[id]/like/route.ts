import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'

/** Toggle like on a post. Auth required. */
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

  const existing = await db.like.findUnique({
    where: { postId_userId: { postId: id, userId: session.id } },
  })

  if (existing) {
    await db.like.delete({ where: { id: existing.id } })
    const count = await db.like.count({ where: { postId: id } })
    return NextResponse.json({ liked: false, count })
  } else {
    await db.like.create({ data: { postId: id, userId: session.id } })
    const count = await db.like.count({ where: { postId: id } })
    return NextResponse.json({ liked: true, count }, { status: 201 })
  }
}
