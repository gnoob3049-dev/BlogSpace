import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'
import { z } from 'zod'

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().max(500).optional().or(z.literal('')),
})

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureSeed()
  const { id } = await ctx.params
  const user = await db.user.findUnique({
    where: { id },
    select: { id: true, name: true, avatarUrl: true, bio: true, role: true, createdAt: true },
  })
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }
  return NextResponse.json({ user })
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  const { id } = await ctx.params
  if (session.id !== id && session.role !== 'admin') {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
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
  if (parsed.data.name !== undefined) data.name = parsed.data.name
  if (parsed.data.bio !== undefined) data.bio = parsed.data.bio || null

  const updated = await db.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, bio: true, avatarUrl: true },
  })
  return NextResponse.json({ user: updated })
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureSeed()
  const session = await getSession()
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  }
  const { id } = await ctx.params
  if (session.id === id) {
    return NextResponse.json({ error: 'You cannot delete your own admin account' }, { status: 400 })
  }
  await db.user.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
