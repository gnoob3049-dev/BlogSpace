import { db } from '../src/lib/db'

async function main() {
  const posts = await db.post.findMany()
  const tagMap: Record<string, string> = {
    'The Quiet Logic of Split-Flap Displays': 'hardware,analog,design,retro',
    'Morning Rituals at Platform 9': 'coffee,ritual,slow-living,morning',
    'Learning to Read the Board': 'guide,basics,how-to,transit',
    'Hashing, Salting, and the Cryptography of Tickets': 'security,auth,backend,code',
    'The Architecture of a Terminal': 'architecture,systems,flow,urban',
    'Slow Coffee and the 6:14 to Kanazawa': 'coffee,travel,japan,ritual',
    'A Field Guide to Delay Codes': 'guide,transit,codes,reference',
    'Designing for the Midnight Traveller': 'design,ux,night,accessibility',
    'The Last Train Home': 'essay,night,reflection,endings',
  }
  let updated = 0
  for (const p of posts) {
    const tags = tagMap[p.title]
    if (tags) {
      await db.post.update({ where: { id: p.id }, data: { tags } })
      updated++
    }
  }
  console.log(`Tagged ${updated} of ${posts.length} posts.`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
