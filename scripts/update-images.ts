import { db } from '../src/lib/db'

const IMAGE_MAP: Record<string, string> = {
  'The Quiet Logic of Split-Flap Displays': '/images/posts/split-flap-displays.jpg',
  'Morning Rituals at Platform 9': '/images/posts/morning-rituals.jpg',
  'Learning to Read the Board': '/images/posts/reading-the-board.jpg',
  'Hashing, Salting, and the Cryptography of Tickets': '/images/posts/cryptography.jpg',
  'The Architecture of a Terminal': '/images/posts/terminal-architecture.jpg',
  'Slow Coffee and the 6:14 to Kanazawa': '/images/posts/slow-coffee.jpg',
  'A Field Guide to Delay Codes': '/images/posts/delay-codes.jpg',
  'Designing for the Midnight Traveller': '/images/posts/midnight-traveller.jpg',
  'The Last Train Home': '/images/posts/last-train-home.jpg',
}

async function main() {
  const posts = await db.post.findMany()
  let updated = 0
  for (const p of posts) {
    const newImage = IMAGE_MAP[p.title]
    if (newImage && p.coverImage !== newImage) {
      await db.post.update({ where: { id: p.id }, data: { coverImage: newImage } })
      updated++
      console.log(`Updated: ${p.title} -> ${newImage}`)
    }
  }
  console.log(`\nUpdated ${updated} of ${posts.length} posts.`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
