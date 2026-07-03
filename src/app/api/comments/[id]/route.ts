import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'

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
