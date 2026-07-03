'use client'

import { useEffect, useState } from 'react'
import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText, FlapScramble } from '@/components/solari/FlapText'
import { DigitCounter } from '@/components/solari/DigitCounter'
import { FlapDigit } from '@/components/solari/FlapDigit'
import { Trophy, Heart, MessageSquare, Users, FileText, ArrowRight, ArrowLeft, Crown, Medal, Award } from 'lucide-react'
import { dateLong } from '@/lib/format'
import { cn } from '@/lib/utils'

type Author = {
  id: string
  name: string
  avatarUrl: string | null
  bio: string | null
  role: string
  createdAt: string
  postCount: number
  followerCount: number
  totalLikes: number
  totalComments: number
  totalBookmarks: number
  score: number
}

export function LeaderboardView() {
  const { navigate } = useRouter()
  const [authors, setAuthors] = useState<Author[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((d) => setAuthors(d.authors ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const top3 = authors.slice(0, 3)
  const rest = authors.slice(3)
  const podiumOrder = [1, 0, 2] // 2nd, 1st, 3rd for visual podium
  const podiumIcons = [<Medal key="medal" className="w-5 h-5" />, <Crown key="crown" className="w-6 h-6" />, <Award key="award" className="w-5 h-5" />]
  const podiumColors = ['#9a9a9a', '#f5c265', '#b08a38']
  const podiumLabels = ['SILVER', 'GOLD', 'BRONZE']

  return (
    <div className="space-y-6">
      <button onClick={() => navigate({ name: 'home' })} className="flap-button !px-3 !py-2 text-[0.65rem] uppercase">
        <ArrowLeft className="w-3.5 h-3.5" /> ALL DEPARTURES
      </button>

      {/* Hero */}
      <DisplayPanel glow className="px-5 py-8 sm:px-8 sm:py-10 crt-scanlines crt-vignette">
        <div className="relative z-10 text-center">
          <div className="inline-flex digit-housing items-center justify-center w-14 h-14 mb-3">
            <Trophy className="w-7 h-7 text-[#e8a840] text-amber-glow" />
          </div>
          <h1 className="text-2xl sm:text-4xl text-[#f5c265] text-amber-glow tracking-wide">
            <FlapText text="CONDUCTORS" stagger={30} />
          </h1>
          <p className="text-amber-dim text-[0.65rem] tracking-[0.25em] uppercase mt-3">
            <FlapScramble text="TOP AUTHORS BY ENGAGEMENT" duration={1300} />
          </p>
        </div>
      </DisplayPanel>

      <GrooveDivider />

      {loading ? (
        <DisplayPanel className="p-12 text-center text-amber-dim text-xs tracking-widest animate-pulse">
          COMPILING RANKINGS...
        </DisplayPanel>
      ) : authors.length === 0 ? (
        <DisplayPanel className="p-12 text-center">
          <p className="text-amber-dim tracking-[0.2em] text-sm">NO CONDUCTORS YET</p>
        </DisplayPanel>
      ) : (
        <>
          {/* Podium — top 3 */}
          {top3.length >= 3 && (
            <div className="grid grid-cols-3 gap-2 sm:gap-4 items-end">
              {podiumOrder.map((idx, vi) => {
                const a = top3[idx]
                if (!a) return null
                const place = idx + 1
                const height = place === 1 ? 'h-48 sm:h-56' : 'h-36 sm:h-44'
                return (
                  <button
                    key={a.id}
                    onClick={() => navigate({ name: 'author', id: a.id })}
                    className={cn('display-panel aged-paper p-3 sm:p-4 flex flex-col items-center gap-2 group relative', height, place === 1 && 'podium-gold')}
                  >
                    <span className="card-corner card-corner-tl" />
                    <span className="card-corner card-corner-tr" />
                    <span className="card-corner card-corner-bl" />
                    <span className="card-corner card-corner-br" />
                    <span style={{ color: podiumColors[idx] }} className="text-amber-glow">
                      {podiumIcons[idx]}
                    </span>
                    <span className="digit-housing px-2 py-0.5 text-[0.6rem] tracking-widest" style={{ color: podiumColors[idx] }}>
                      <FlapDigit value={String(place).padStart(2, '0')} duration={600} delay={vi * 100} />
                    </span>
                    {a.avatarUrl ? (
                      <img src={a.avatarUrl} alt={a.name} className="w-10 h-10 sm:w-12 sm:h-12 solari-avatar object-cover" />
                    ) : (
                      <span className="w-10 h-10 sm:w-12 sm:h-12 digit-housing flex items-center justify-center text-[#e8a840]">
                        {a.name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="display-text text-xs sm:text-sm text-center line-clamp-1">{a.name}</span>
                    <span className="text-[0.5rem] text-amber-dim tracking-widest uppercase">{podiumLabels[idx]}</span>
                    <div className="flex items-center gap-2 text-[0.55rem] text-amber-dim mt-auto">
                      <span className="inline-flex items-center gap-0.5"><Heart className="w-2.5 h-2.5" />{a.totalLikes}</span>
                      <span className="inline-flex items-center gap-0.5"><Users className="w-2.5 h-2.5" />{a.followerCount}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          <GrooveDivider />

          {/* Remaining rankings — table */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <StatusDot label="FULL RANKINGS" />
              <span className="text-[0.7rem] text-amber-dim tracking-widest">{authors.length} CONDUCTORS</span>
              <div className="flex-1 groove-divider" />
            </div>
            <DisplayPanel className="overflow-hidden">
              <div className="solari-scroll max-h-[500px] overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-[#0a0a0a] border-b border-[#333]">
                    <tr className="text-amber-dim tracking-widest">
                      <th className="text-left p-3 font-normal w-12">RANK</th>
                      <th className="text-left p-3 font-normal">CONDUCTOR</th>
                      <th className="text-center p-3 font-normal hidden sm:table-cell">POSTS</th>
                      <th className="text-center p-3 font-normal hidden sm:table-cell">LIKES</th>
                      <th className="text-center p-3 font-normal hidden md:table-cell">NOTES</th>
                      <th className="text-center p-3 font-normal hidden md:table-cell">FOLLOWERS</th>
                      <th className="text-right p-3 font-normal">SCORE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {authors.map((a, i) => (
                      <tr
                        key={a.id}
                        onClick={() => navigate({ name: 'author', id: a.id })}
                        className="border-b border-[#232323] hover:bg-[#1a1a1a] cursor-pointer transition-colors"
                      >
                        <td className="p-3">
                          <span className="digit-housing inline-flex items-center justify-center w-7 h-7 text-[#f5c265] text-amber-glow text-xs tabular-nums">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            {a.avatarUrl ? (
                              <img src={a.avatarUrl} alt={a.name} className="w-6 h-6 solari-avatar object-cover" />
                            ) : (
                              <span className="w-6 h-6 digit-housing flex items-center justify-center text-[0.6rem] text-[#e8a840]">
                                {a.name.slice(0, 1).toUpperCase()}
                              </span>
                            )}
                            <span className="text-[#e8a840] truncate">{a.name}</span>
                          </div>
                        </td>
                        <td className="p-3 text-center text-[#c9a452] hidden sm:table-cell">{a.postCount}</td>
                        <td className="p-3 text-center text-[#c9a452] hidden sm:table-cell">{a.totalLikes}</td>
                        <td className="p-3 text-center text-[#c9a452] hidden md:table-cell">{a.totalComments}</td>
                        <td className="p-3 text-center text-[#c9a452] hidden md:table-cell">{a.followerCount}</td>
                        <td className="p-3 text-right">
                          <span className="digit-housing inline-flex items-center justify-center px-2 py-0.5 text-[#f5c265] text-amber-glow text-xs tabular-nums">
                            {a.score}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DisplayPanel>
          </div>
        </>
      )}
    </div>
  )
}
