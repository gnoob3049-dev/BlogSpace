import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'

/** Get the current user's bookmarked posts. Auth required. */
export async function GET(req: NextRequest) {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'))
  const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') ?? '6')))

  const [total, bookmarks] = await Promise.all([
    db.bookmark.count({ where: { userId: session.id } }),
    db.bookmark.findMany({
      where: { userId: session.id },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        post: {
          include: {
            author: { select: { id: true, name: true, avatarUrl: true, bio: true } },
            _count: { select: { comments: true, likes: true } },
          },
        },
      },
    }),
  ])

  const posts = bookmarks.map((b) => ({
    ...b.post,
    likeCount: b.post._count.likes,
    bookmarkedAt: b.createdAt,
  }))

  return NextResponse.json({
    posts,
    total,
    page,
    limit,
    hasMore: page * limit < total,
  })
}
