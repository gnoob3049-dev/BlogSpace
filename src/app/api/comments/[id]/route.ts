import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'
import { z } from 'zod'

const editSchema = z.object({
  text: z.string().min(1, 'Comment cannot be empty').max(1000, 'Comment too long'),
})

/** Edit a comment — owner only (admins can delete but not edit others' words). */
export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  const { id } = await ctx.params
  const comment = await db.comment.findUnique({ where: { id } })
  if (!comment) {
    return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
  }
  if (comment.authorId !== session.id) {
    return NextResponse.json({ error: 'You can only edit your own comments' }, { status: 403 })
  }
  const body = await req.json().catch(() => null)
  const parsed = editSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 },
    )
  }
  const updated = await db.comment.update({
    where: { id },
    data: { text: parsed.data.text.trim() },
    include: { author: { select: { id: true, name: true, avatarUrl: true } } },
  })
  return NextResponse.json({ comment: updated })
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  const { id } = await ctx.params
  const comment = await db.comment.findUnique({ where: { id } })
  if (!comment) {
    return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
  }
  const isOwner = comment.authorId === session.id
  const isAdmin = session.role === 'admin'
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: 'You can only delete your own comments' }, { status: 403 })
  }
  await db.comment.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
