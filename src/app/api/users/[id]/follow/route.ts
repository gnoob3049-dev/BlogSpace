import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'

/** Toggle follow on an author. Auth required. Cannot follow self. */
export async function POST(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  const { id } = await ctx.params
  if (id === session.id) {
    return NextResponse.json({ error: 'You cannot follow yourself' }, { status: 400 })
  }
  const target = await db.user.findUnique({ where: { id } })
  if (!target) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const existing = await db.follow.findUnique({
    where: { followerId_followingId: { followerId: session.id, followingId: id } },
  })

  if (existing) {
    await db.follow.delete({ where: { id: existing.id } })
    const followers = await db.follow.count({ where: { followingId: id } })
    return NextResponse.json({ following: false, followers })
  } else {
    await db.follow.create({ data: { followerId: session.id, followingId: id } })
    const followers = await db.follow.count({ where: { followingId: id } })
    return NextResponse.json({ following: true, followers }, { status: 201 })
  }
}
