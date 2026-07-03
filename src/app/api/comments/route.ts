import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'
import { z } from 'zod'

const createSchema = z.object({
  postId: z.string().min(1),
  text: z.string().min(1, 'Comment cannot be empty').max(1000, 'Comment too long'),
  parentId: z.string().optional().nullable(),
})

export async function POST(req: NextRequest) {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  const body = await req.json().catch(() => null)
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 },
    )
  }
  const { postId, text, parentId } = parsed.data

  const post = await db.post.findUnique({ where: { id: postId } })
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }

  // Validate parent comment if provided
  if (parentId) {
    const parent = await db.comment.findUnique({ where: { id: parentId } })
    if (!parent || parent.postId !== postId) {
      return NextResponse.json({ error: 'Invalid parent comment' }, { status: 400 })
    }
  }

  const comment = await db.comment.create({
    data: { postId, authorId: session.id, text, parentId: parentId || null },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true } },
    },
  })
  return NextResponse.json({ comment }, { status: 201 })
}
