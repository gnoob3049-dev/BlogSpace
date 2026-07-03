import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'
import { z } from 'zod'

const createSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  category: z.string().min(1, 'Category required'),
  tags: z.string().optional().or(z.literal('')),
  coverImage: z.string().url('Cover image must be a valid URL').optional().or(z.literal('')),
})

export async function GET(req: NextRequest) {
  await ensureSeed()
  const { searchParams } = new URL(req.url)
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'))
  const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') ?? '6')))
  const search = searchParams.get('search')?.trim() ?? ''
  const category = searchParams.get('category')?.trim() ?? ''
  const tag = searchParams.get('tag')?.trim() ?? ''
  const sort = (searchParams.get('sort') ?? 'newest') as 'newest' | 'liked' | 'commented'

  const where: Record<string, unknown> = {}
  if (search) where.title = { contains: search }
  if (category && category !== 'All') where.category = category
  if (tag) where.tags = { contains: tag }

  const session = await getSession()

  // For count-based sorting we need all matches with counts, then sort+paginate in JS.
  // For "newest" we can paginate at the DB level for efficiency.
  if (sort === 'newest') {
    const [total, posts] = await Promise.all([
      db.post.count({ where }),
      db.post.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          author: { select: { id: true, name: true, avatarUrl: true, bio: true } },
          _count: { select: { comments: true, likes: true } },
          ...(session
            ? {
                likes: { where: { userId: session.id }, select: { id: true } },
                bookmarks: { where: { userId: session.id }, select: { id: true } },
              }
            : {}),
        },
      }),
    ])
    const shaped = posts.map(({ likes, bookmarks, ...p }) => ({
      ...p,
      likeCount: p._count.likes,
      liked: likes ? likes.length > 0 : false,
      bookmarked: bookmarks ? bookmarks.length > 0 : false,
    }))
    return NextResponse.json({ posts: shaped, total, page, limit, hasMore: page * limit < total })
  }

  // liked / commented: fetch all matching, sort in JS, paginate
  const all = await db.post.findMany({
    where,
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, bio: true } },
      _count: { select: { comments: true, likes: true } },
      ...(session
        ? {
            likes: { where: { userId: session.id }, select: { id: true } },
            bookmarks: { where: { userId: session.id }, select: { id: true } },
          }
        : {}),
    },
  })

  const sorted = all.sort((a, b) => {
    if (sort === 'liked') {
      const diff = b._count.likes - a._count.likes
      if (diff !== 0) return diff
    } else {
      const diff = b._count.comments - a._count.comments
      if (diff !== 0) return diff
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  const total = sorted.length
  const paged = sorted.slice((page - 1) * limit, page * limit)
  const shaped = paged.map(({ likes, bookmarks, ...p }) => ({
    ...p,
    likeCount: p._count.likes,
    liked: likes ? likes.length > 0 : false,
    bookmarked: bookmarks ? bookmarks.length > 0 : false,
  }))

  return NextResponse.json({ posts: shaped, total, page, limit, hasMore: page * limit < total })
}

export async function POST(req: NextRequest) {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  if (session.role !== 'author' && session.role !== 'admin') {
    return NextResponse.json({ error: 'Only authors and admins can create posts' }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 },
    )
  }
  const { title, content, category, tags, coverImage } = parsed.data

  const post = await db.post.create({
    data: {
      title,
      content,
      category,
      tags: tags || null,
      coverImage: coverImage || null,
      authorId: session.id,
    },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, bio: true } },
    },
  })

  return NextResponse.json({ post }, { status: 201 })
}
