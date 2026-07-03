import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, ensureSeed } from '@/lib/auth'

export async function GET() {
  await ensureSeed()
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ user: null })
  }
  // refresh from DB to get latest bio / avatar
  const user = await db.user.findUnique({
    where: { id: session.id },
    select: { id: true, name: true, email: true, role: true, bio: true, avatarUrl: true, createdAt: true },
  })
  return NextResponse.json({ user })
}
