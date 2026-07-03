import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'
import { z } from 'zod'

const updateSchema = z.object({
  title: z.string().min(3).optional(),
  content: z.string().min(10).optional(),
  category: z.string().min(1).optional(),
  tags: z.string().optional().or(z.literal('')).or(z.null()),
  coverImage: z.string().url().optional().or(z.literal('')).or(z.null()),
})

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureSeed()
  const { id } = await ctx.params
  const session = await getSession()
  const post = await db.post.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          bio: true,
          createdAt: true,
          _count: { select: { posts: true, followers: true } },
          ...(session
            ? { followers: { where: { followerId: session.id }, select: { id: true } } }
            : {}),
        },
      },
      comments: {
        where: { parentId: null },
        orderBy: { createdAt: 'desc' },
        include: {
          author: { select: { id: true, name: true, avatarUrl: true } },
          reactions: {
            select: { emoji: true, userId: true },
          },
          replies: {
            orderBy: { createdAt: 'asc' },
            include: {
              author: { select: { id: true, name: true, avatarUrl: true } },
              reactions: {
                select: { emoji: true, userId: true },
              },
            },
          },
        },
      },
      _count: { select: { comments: true, likes: true, bookmarks: true } },
      ...(session
        ? {
            likes: { where: { userId: session.id }, select: { id: true } },
            bookmarks: { where: { userId: session.id }, select: { id: true } },
          }
        : {}),
    },
  })
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }
  const { likes, bookmarks, ...rest } = post
  const { followers, ...author } = rest.author
  return NextResponse.json({
    post: {
      ...rest,
      author: {
        ...author,
        followerCount: author._count.followers,
        following: followers ? followers.length > 0 : false,
      },
      likeCount: rest._count.likes,
      liked: likes ? likes.length > 0 : false,
      bookmarked: bookmarks ? bookmarks.length > 0 : false,
    },
  })
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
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
  const isOwner = post.authorId === session.id
  const isAdmin = session.role === 'admin'
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: 'You can only edit your own posts' }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 },
    )
  }
  const data: Record<string, unknown> = {}
  if (parsed.data.title !== undefined) data.title = parsed.data.title
  if (parsed.data.content !== undefined) data.content = parsed.data.content
  if (parsed.data.category !== undefined) data.category = parsed.data.category
  if (parsed.data.tags !== undefined) data.tags = parsed.data.tags || null
  if (parsed.data.coverImage !== undefined) data.coverImage = parsed.data.coverImage || null

  const updated = await db.post.update({
    where: { id },
    data,
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, bio: true } },
    },
  })
  return NextResponse.json({ post: updated })
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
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
  const isOwner = post.authorId === session.id
  const isAdmin = session.role === 'admin'
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: 'You can only delete your own posts' }, { status: 403 })
  }
  await db.post.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
