import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeed } from '@/lib/auth'

/** Get all unique tags across posts with their counts. */
export async function GET() {
  await ensureSeed()
  const posts = await db.post.findMany({ select: { tags: true } })
  const tagCounts: Record<string, number> = {}
  for (const p of posts) {
    if (!p.tags) continue
    for (const tag of p.tags.split(',').map((t) => t.trim()).filter(Boolean)) {
      tagCounts[tag] = (tagCounts[tag] ?? 0) + 1
    }
  }
  const tags = Object.entries(tagCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
  return NextResponse.json({ tags })
}
