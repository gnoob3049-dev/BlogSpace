import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'

/** Get the current user's followed authors. Auth required. */
export async function GET() {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }

  const follows = await db.follow.findMany({
    where: { followerId: session.id },
    orderBy: { createdAt: 'desc' },
    include: {
      following: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          bio: true,
          role: true,
          createdAt: true,
          _count: { select: { posts: true, followers: true } },
        },
      },
    },
  })

  const authors = follows.map((f) => f.following)
  return NextResponse.json({ authors })
}
