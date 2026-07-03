import { db } from '../src/lib/db'

async function main() {
  // Create a series "The Midnight Terminal" with 3 posts by Hideo
  const hideo = await db.user.findFirst({ where: { email: 'hideo@blogspace.io' } })
  if (!hideo) { console.log('Hideo not found'); return }

  const hideoPosts = await db.post.findMany({ where: { authorId: hideo.id }, orderBy: { createdAt: 'asc' } })
  if (hideoPosts.length >= 3) {
    await db.post.update({ where: { id: hideoPosts[0].id }, data: { series: 'The Midnight Terminal', seriesOrder: 1 } })
    await db.post.update({ where: { id: hideoPosts[1].id }, data: { series: 'The Midnight Terminal', seriesOrder: 2 } })
    await db.post.update({ where: { id: hideoPosts[2].id }, data: { series: 'The Midnight Terminal', seriesOrder: 3 } })
    console.log(`Tagged 3 posts with series "The Midnight Terminal"`)
  }

  // Create a series "Logic & Cryptography" with Ada's 2 posts
  const ada = await db.user.findFirst({ where: { email: 'ada@blogspace.io' } })
  if (!ada) { console.log('Ada not found'); return }
  const adaPosts = await db.post.findMany({ where: { authorId: ada.id }, orderBy: { createdAt: 'asc' } })
  if (adaPosts.length >= 2) {
    await db.post.update({ where: { id: adaPosts[0].id }, data: { series: 'Logic & Cryptography', seriesOrder: 1 } })
    await db.post.update({ where: { id: adaPosts[1].id }, data: { series: 'Logic & Cryptography', seriesOrder: 2 } })
    console.log(`Tagged 2 posts with series "Logic & Cryptography"`)
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
