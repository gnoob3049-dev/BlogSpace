import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed, getSession } from '@/lib/auth'

export async function GET(_req: NextRequest, ctx: { params: Promise<{ userId: string }> }) {
  await ensureSeed()
  const { userId } = await ctx.params
  const session = await getSession()
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      bio: true,
      role: true,
      createdAt: true,
      _count: { select: { posts: true, followers: true, following: true } },
      ...(session
        ? { followers: { where: { followerId: session.id }, select: { id: true } } }
        : {}),
    },
  })
  if (!user) {
    return NextResponse.json({ error: 'Author not found' }, { status: 404 })
  }
  const { followers, ...rest } = user
  const author = {
    ...rest,
    followerCount: rest._count.followers,
    followingCount: rest._count.following,
    postCount: rest._count.posts,
    following: followers ? followers.length > 0 : false,
  }
  const posts = await db.post.findMany({
    where: { authorId: userId },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { comments: true, likes: true } },
    },
  })
  return NextResponse.json({ author, posts })
}
