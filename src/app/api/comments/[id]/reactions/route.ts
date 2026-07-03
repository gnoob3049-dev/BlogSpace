import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'
import { z } from 'zod'

const ALLOWED_EMOJIS = ['👍', '❤️', '🔥', '🚂', '💡', '☕']

const schema = z.object({
  emoji: z.string().refine((e) => ALLOWED_EMOJIS.includes(e), 'Invalid emoji'),
})

/** Toggle a reaction on a comment. Auth required. */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  const { id: commentId } = await ctx.params
  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid' }, { status: 400 })
  }

  const comment = await db.comment.findUnique({ where: { id: commentId } })
  if (!comment) {
    return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
  }

  const existing = await db.reaction.findUnique({
    where: { commentId_userId_emoji: { commentId, userId: session.id, emoji: parsed.data.emoji } },
  })

  if (existing) {
    await db.reaction.delete({ where: { id: existing.id } })
    return NextResponse.json({ reacted: false })
  } else {
    await db.reaction.create({ data: { commentId, userId: session.id, emoji: parsed.data.emoji } })
    return NextResponse.json({ reacted: true }, { status: 201 })
  }
}
