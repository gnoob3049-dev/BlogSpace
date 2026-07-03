import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import bcrypt from 'bcryptjs'
import { db } from './db'

export const JWT_SECRET = process.env.JWT_SECRET || 'blogspace-solari-secret-key-2024'
const TOKEN_COOKIE = 'blogspace_token'
const TOKEN_TTL = '7d'

export type Role = 'reader' | 'author' | 'admin'

export type SessionUser = {
  id: string
  email: string
  name: string
  role: Role
  bio: string | null
  avatarUrl: string | null
}

export function hashPassword(password: string) {
  return bcrypt.hashSync(password, 10)
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compareSync(password, hash)
}

export function signToken(user: { id: string; email: string; name: string; role: Role }) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: TOKEN_TTL } as jwt.SignOptions,
  )
}

export function verifyToken(token: string): SessionUser | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as SessionUser
    return payload
  } catch {
    return null
  }
}

/** Read session from the cookie. Works in Server Components / Route Handlers. */
export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies()
  const token = store.get(TOKEN_COOKIE)?.value
  if (!token) return null
  return verifyToken(token)
}

export async function setTokenCookie(token: string) {
  const store = await cookies()
  store.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
}

export async function clearTokenCookie() {
  const store = await cookies()
  store.set(TOKEN_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 })
}

export { TOKEN_COOKIE }

/** Ensure the DB always has a default admin + sample author + posts on first run. */
export async function ensureSeed() {
  const count = await db.user.count()
  if (count > 0) return

  const adminPass = hashPassword('admin123')
  const authorPass = hashPassword('author123')
  const readerPass = hashPassword('reader123')

  const admin = await db.user.create({
    data: {
      name: 'Station Master',
      email: 'admin@blogspace.io',
      password: adminPass,
      role: 'admin',
      bio: 'Keeper of the departure board. Oversees all departures and arrivals across the BlogSpace terminal.',
      avatarUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=stationmaster',
    },
  })

  const author1 = await db.user.create({
    data: {
      name: 'Ada Lovelace',
      email: 'ada@blogspace.io',
      password: authorPass,
      role: 'author',
      bio: 'Pioneer of computation. Writing about algorithms, logic engines, and the poetry of machines.',
      avatarUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=ada',
    },
  })

  const author2 = await db.user.create({
    data: {
      name: 'Hideo Tanaka',
      email: 'hideo@blogspace.io',
      password: authorPass,
      role: 'author',
      bio: 'Essayist on design, transit systems, and the analog aesthetics of a midnight station.',
      avatarUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=hideo',
    },
  })

  const author3 = await db.user.create({
    data: {
      name: 'Marisol Vega',
      email: 'marisol@blogspace.io',
      password: authorPass,
      role: 'author',
      bio: 'Lifestyle correspondent chronicling slow mornings, strong coffee, and the rituals of craft.',
      avatarUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=marisol',
    },
  })

  await db.user.create({
    data: {
      name: 'Commuter Guest',
      email: 'reader@blogspace.io',
      password: readerPass,
      role: 'reader',
      bio: 'A frequent traveller through the BlogSpace terminal.',
      avatarUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=commuter',
    },
  })

  const posts = [
    {
      title: 'The Quiet Logic of Split-Flap Displays',
      category: 'Tech',
      authorId: author1.id,
      coverImage: 'https://images.unsplash.com/photo-1474302770737-173ee21bab63?w=800&q=80',
      content: `# The Quiet Logic of Split-Flap Displays

Before the smooth glow of **LCD panels**, transit information arrived with a *mechanical clatter*. Each character was a physical flap, half-visible, spinning into place.

## Why it still matters

- **Legibility** in bright sunlight
- **Ambient feedback** — you could hear the update
- **Atmosphere** — the warmth of analog motion

> "A station without sound is a station without soul."

The split-flap is a reminder that information has *texture*. We read with our ears as much as our eyes.

\`\`\`
TIME   DESTINATION    GATE  STATUS
14:32  KYOTO         4     ON TIME
14:45  OSAKA         7     BOARDING
\`\`\`

The next time you see one of these boards, listen. That flutter is a small machine thinking out loud.`,
    },
    {
      title: 'Morning Rituals at Platform 9',
      category: 'Lifestyle',
      authorId: author3.id,
      coverImage: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80',
      content: `# Morning Rituals at Platform 9

There is a particular kind of **quiet** that lives in a train station at 5:47 AM.

## The sequence

1. The first espresso, pulled by someone who has done it ten thousand times
2. The hiss of the departure board cycling
3. The slow accumulation of travellers, each wrapped in their own dawn

Coffee in a paper cup, steam curling toward the vaulted ceiling. The board ticks. *Kyoto, 6:12, Platform 4.*

> "The morning belongs to those who arrive before the crowds."

This is not productivity. This is *presence*. The station asks nothing of you except that you wait, and notice.`,
    },
    {
      title: 'Learning to Read the Board',
      category: 'Education',
      authorId: author2.id,
      coverImage: 'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=800&q=80',
      content: `# Learning to Read the Board

A departure board is a **data structure** made physical. Let's decode it.

## The columns

| Field        | Meaning                          |
|--------------|----------------------------------|
| Time         | Scheduled departure              |
| Destination  | End of line                      |
| Gate         | Boarding platform                |
| Status       | On time / Delayed / Boarding     |

## Reading between the flaps

When a status changes, you hear it before you see it. The *clack-clack-clack* of flaps turning is a notification system older than your phone.

### Practice

Look at the board. Find your train. Notice how your eye trains itself to scan only the column that matters.

That is the whole art: **filter signal from mechanical noise**.`,
    },
    {
      title: 'Hashing, Salting, and the Cryptography of Tickets',
      category: 'Tech',
      authorId: author1.id,
      coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
      content: `# Hashing, Salting, and the Cryptography of Tickets

Every ticket has a number. Every number, a secret.

## The basics

A **hash** is a one-way transformation. You can turn a password into a hash, but not the other way around.

\`\`\`js
const hash = bcrypt.hashSync(password, 10)
\`\`\`

## Why salt?

Without a *salt*, two users with the same password get the same hash. Salt adds randomness so every hash is unique — even for identical inputs.

> "Security is not a feature. It is a habit."

### The takeaway

Store the hash, never the password. Verify by re-hashing the input and comparing. This is how every login — including yours — actually works.`,
    },
    {
      title: 'The Architecture of a Terminal',
      category: 'Tech',
      authorId: author2.id,
      coverImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80',
      content: `# The Architecture of a Terminal

A great terminal is a **flow system**. People arrive, sort themselves, and depart — ideally without collision.

## The three zones

1. **Arrival** — ticketing, information, orientation
2. **Transition** — retail, waiting, observation
3. **Departure** — gating, boarding, leaving

Each zone has its own rhythm. The board is the *nervous system* connecting them.

> "Good architecture is invisible. You only notice it when it fails."

The next time you move through a station, notice where you speed up and where you slow down. That cadence was designed.`,
    },
    {
      title: 'Slow Coffee and the 6:14 to Kanazawa',
      category: 'Lifestyle',
      authorId: author3.id,
      coverImage: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=800&q=80',
      content: `# Slow Coffee and the 6:14 to Kanazawa

The 6:14 does not wait. But the minutes before it — those are yours.

## The ritual

- Arrive twelve minutes early
- Order the small cup, not the large
- Stand at the counter; never sit
- Watch the board, not your phone

> "Hurry is the enemy of taste."

There is a particular flavour to coffee drunk while *anticipating departure*. It tastes like possibility. The 6:14 will take you somewhere, and the cup is the small ceremony that marks the threshold.`,
    },
    {
      title: 'A Field Guide to Delay Codes',
      category: 'Education',
      authorId: author2.id,
      coverImage: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&q=80',
      content: `# A Field Guide to Delay Codes

Every "DELAYED" on the board hides a story. Here are the common ones.

## The codes

| Code | Meaning                    |
|------|----------------------------|
| T1   | Signal fault               |
| T2   | Weather                    |
| T3   | Passenger incident         |
| T4   | Equipment malfunction      |
| T5   | Crew availability          |

## Reading the board's mood

A single T2 on a rainy Tuesday is routine. Three T1s in an hour means the system is *stressed*.

> "Delays are not failures. They are the system protecting itself."

Learn the codes and the board becomes a narrative, not just a schedule.`,
    },
    {
      title: 'Designing for the Midnight Traveller',
      category: 'Tech',
      authorId: author2.id,
      coverImage: 'https://images.unsplash.com/photo-1517022812141-23620dba5c23?w=800&q=80',
      content: `# Designing for the Midnight Traveller

At 1 AM the terminal is nearly empty. The board glows amber. This is the *edge case* most designers forget.

## Principles

- **Warmth over brightness** — amber beats blue at night
- **Sound as feedback** — the clack is reassuring, not noise
- **Silent failure** — never strand a traveller with a blank screen

> "Design for the person who is tired, alone, and depends on you."

The midnight traveller is your most honest user. They have no patience for cleverness. They need *clarity*.`,
    },
  ]

  for (const p of posts) {
    await db.post.create({ data: p })
  }
}
