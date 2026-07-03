import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'

/** Author dashboard stats — engagement metrics for the logged-in author/admin. */
export async function GET() {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  if (session.role !== 'author' && session.role !== 'admin') {
    return NextResponse.json({ error: 'Author access required' }, { status: 403 })
  }

  // All posts by this author
  const posts = await db.post.findMany({
    where: { authorId: session.id },
    include: {
      _count: { select: { likes: true, comments: true, bookmarks: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  const totalPosts = posts.length
  const totalLikes = posts.reduce((s, p) => s + p._count.likes, 0)
  const totalComments = posts.reduce((s, p) => s + p._count.comments, 0)
  const totalBookmarks = posts.reduce((s, p) => s + p._count.bookmarks, 0)

  // follower count
  const followers = await db.follow.count({ where: { followingId: session.id } })

  // top posts by engagement (likes*2 + comments + bookmarks)
  const topPosts = [...posts]
    .map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      coverImage: p.coverImage,
      createdAt: p.createdAt,
      likes: p._count.likes,
      comments: p._count.comments,
      bookmarks: p._count.bookmarks,
      score: p._count.likes * 2 + p._count.comments + p._count.bookmarks,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)

  // category breakdown
  const categoryStats: Record<string, { posts: number; likes: number }> = {}
  for (const p of posts) {
    if (!categoryStats[p.category]) categoryStats[p.category] = { posts: 0, likes: 0 }
    categoryStats[p.category].posts++
    categoryStats[p.category].likes += p._count.likes
  }

  return NextResponse.json({
    stats: {
      totalPosts,
      totalLikes,
      totalComments,
      totalBookmarks,
      followers,
    },
    topPosts,
    categoryStats,
  })
}
