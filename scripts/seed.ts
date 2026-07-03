import { db } from '../src/lib/db'
import { ensureSeed } from '../src/lib/auth'

async function main() {
  await ensureSeed()
  const users = await db.user.findMany({ select: { name: true, email: true, role: true } })
  const posts = await db.post.count()
  console.log('Seed complete.')
  console.log('Users:', users)
  console.log('Posts:', posts)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
