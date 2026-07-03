import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/auth'

/** Search users by name for @mentions autocomplete. Returns up to 5 matches. */
export async function GET(req: NextRequest) {
  await ensureSeed()
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.trim() ?? ''
  if (q.length < 1) {
    return NextResponse.json({ users: [] })
  }
  const users = await db.user.findMany({
    where: { name: { contains: q } },
    take: 5,
    select: { id: true, name: true, avatarUrl: true },
    orderBy: { name: 'asc' },
  })
  return NextResponse.json({ users })
}
