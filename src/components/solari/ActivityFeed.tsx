'use client'

import { useEffect, useState } from 'react'
import { useRouter } from '@/store/router'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapText } from '@/components/solari/FlapText'
import { Radio, Heart, MessageSquare, UserPlus, Bookmark, FileText, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type Activity = {
  id: string
  type: 'post' | 'comment' | 'like' | 'follow' | 'bookmark'
  user: { id: string; name: string; avatarUrl: string | null }
  target?: { id: string; title?: string; name?: string }
  createdAt: string
}

const TYPE_CONFIG = {
  post: { icon: <FileText className="w-3 h-3" />, label: 'PUBLISHED', color: 'text-[#7ab8d4]', verb: 'published' },
  comment: { icon: <MessageSquare className="w-3 h-3" />, label: 'COMMENTED', color: 'text-[#7ad48a]', verb: 'noted on' },
  like: { icon: <Heart className="w-3 h-3" />, label: 'ENDORSED', color: 'text-[#d45a9a]', verb: 'endorsed' },
  follow: { icon: <UserPlus className="w-3 h-3" />, label: 'FOLLOWED', color: 'text-[#c4d45a]', verb: 'started following' },
  bookmark: { icon: <Bookmark className="w-3 h-3" />, label: 'SAVED', color: 'text-[#d4a05a]', verb: 'saved' },
}

/**
 * ActivityFeed — a "Now Boarding" live feed showing recent activity
 * across the platform (posts, comments, likes, follows, bookmarks).
 */
export function ActivityFeed() {
  const { navigate } = useRouter()
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = () => {
      fetch('/api/activity?limit=12')
        .then((r) => r.json())
        .then((d) => { if (active) setActivities(d.activities ?? []) })
        .catch(() => {})
        .finally(() => { if (active) setLoading(false) })
    }
    load()
    // refresh every 30s
    const interval = setInterval(load, 30000)
    return () => { active = false; clearInterval(interval) }
  }, [])

  if (!loading && activities.length === 0) return null

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <Radio className="w-4 h-4 text-[#f5c265] text-amber-glow amber-blink" />
        <span className="text-[0.7rem] tracking-[0.25em] text-[#f5c265] text-amber-glow uppercase">
          <FlapText text="NOW BOARDING" stagger={25} />
        </span>
        <StatusDot label="LIVE" />
        <div className="flex-1 groove-divider" />
      </div>
      <DisplayPanel className="overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-amber-dim text-xs tracking-widest animate-pulse">
            TUNING INTO THE FREQUENCY...
          </div>
        ) : (
          <div className="solari-scroll max-h-[400px] overflow-y-auto">
            {activities.map((a, i) => {
              const cfg = TYPE_CONFIG[a.type]
              return (
                <div
                  key={a.id}
                  className="activity-item flex items-center gap-3 p-2.5 border-b border-[#232323] last:border-b-0 hover:bg-[#1a1a1a] transition-colors group"
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  {/* Type icon */}
                  <span className={cn('digit-housing shrink-0 w-7 h-7 flex items-center justify-center', cfg.color)}>
                    {cfg.icon}
                  </span>
                  {/* User + action */}
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <button
                      onClick={() => navigate({ name: 'author', id: a.user.id })}
                      className="flex items-center gap-1.5 hover:opacity-80 shrink-0"
                    >
                      {a.user.avatarUrl ? (
                        <img src={a.user.avatarUrl} alt={a.user.name} className="w-5 h-5 solari-avatar object-cover" />
                      ) : (
                        <span className="w-5 h-5 digit-housing flex items-center justify-center text-[0.5rem] text-[#e8a840]">
                          {a.user.name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <span className="text-[0.7rem] text-[#e8a840] truncate max-w-[80px]">{a.user.name}</span>
                    </button>
                    <span className="text-[0.55rem] text-amber-dim tracking-widest uppercase shrink-0">{cfg.label}</span>
                    {a.target?.title && (
                      <button
                        onClick={() => a.type !== 'follow' && navigate({ name: 'post', id: a.target!.id })}
                        className="text-[0.7rem] text-[#c9a452] hover:text-[#f5c265] truncate min-w-0"
                      >
                        {a.target.title}
                      </button>
                    )}
                    {a.type === 'follow' && a.target?.name && (
                      <button
                        onClick={() => navigate({ name: 'author', id: a.target!.id })}
                        className="text-[0.7rem] text-[#c9a452] hover:text-[#f5c265] truncate"
                      >
                        {a.target.name}
                      </button>
                    )}
                  </div>
                  {/* Time */}
                  <span className="text-[0.5rem] text-amber-dim tracking-wider shrink-0">
                    {timeAgo(a.createdAt)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </DisplayPanel>
    </div>
  )
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'now'
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  return `${days}d`
}
