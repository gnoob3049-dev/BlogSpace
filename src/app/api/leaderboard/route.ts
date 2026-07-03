import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/auth'

/** Author leaderboard — ranks authors by total engagement (likes×2 + comments + followers). */
export async function GET() {
  await ensureSeed()
  const authors = await db.user.findMany({
    where: { role: { in: ['author', 'admin'] } },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      bio: true,
      role: true,
      createdAt: true,
      _count: { select: { posts: true, followers: true, following: true } },
      posts: {
        select: {
          _count: { select: { likes: true, comments: true, bookmarks: true } },
        },
      },
    },
  })

  const ranked = authors
    .map((a) => {
      const totalLikes = a.posts.reduce((s, p) => s + p._count.likes, 0)
      const totalComments = a.posts.reduce((s, p) => s + p._count.comments, 0)
      const totalBookmarks = a.posts.reduce((s, p) => s + p._count.bookmarks, 0)
      const followers = a._count.followers
      const score = totalLikes * 2 + totalComments + followers + totalBookmarks
      return {
        id: a.id,
        name: a.name,
        avatarUrl: a.avatarUrl,
        bio: a.bio,
        role: a.role,
        createdAt: a.createdAt,
        postCount: a._count.posts,
        followerCount: followers,
        totalLikes,
        totalComments,
        totalBookmarks,
        score,
      }
    })
    .sort((a, b) => b.score - a.score || b.postCount - a.postCount)

  return NextResponse.json({ authors: ranked })
}
