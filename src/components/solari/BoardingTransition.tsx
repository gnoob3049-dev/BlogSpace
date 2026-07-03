'use client'

import { useRouter } from '@/store/router'

const LABELS: Record<string, string> = {
  home: 'ALL DEPARTURES',
  post: 'NOW ARRIVING',
  write: 'NEW DEPARTURE',
  edit: 'AMENDING TICKET',
  author: 'CONDUCTOR PROFILE',
  login: 'CHECK IN',
  register: 'ISSUE TICKET',
  admin: 'CONTROL TOWER',
  profile: 'YOUR TICKET',
  bookmarks: 'SAVED LIST',
  dashboard: 'ENGAGEMENT',
  discover: 'DISCOVER',
  sitemap: 'STATION MAP',
  leaderboard: 'CONDUCTORS',
}

/**
 * BoardingTransition — a brief full-screen flap-board overlay that plays
 * when navigating between routes. Uses the route as a React key so each
 * navigation remounts the element and replays the CSS animation. No
 * state needed — the animation auto-fades via CSS keyframes.
 */
export function BoardingTransition() {
  const { route } = useRouter()
  const label = LABELS[route.name] ?? 'NOW BOARDING'

  return (
    <div
      key={`${route.name}-${JSON.stringify(route)}`}
      className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center boarding-overlay"
    >
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="amber-blink inline-block w-1.5 h-1.5 rounded-full bg-[#e8a840] shadow-[0_0_6px_rgba(232,168,64,0.8)]" />
          <span className="text-[0.6rem] tracking-[0.3em] text-amber-dim uppercase">TRANSIT</span>
          <span className="amber-blink inline-block w-1.5 h-1.5 rounded-full bg-[#e8a840] shadow-[0_0_6px_rgba(232,168,64,0.8)]" />
        </div>
        <div className="flex items-center justify-center gap-1">
          {Array.from(label).map((ch, i) => (
            <span
              key={i}
              className="flap-cell digit-settle inline-flex items-center justify-center w-[1.2em] h-[1.6em] text-lg sm:text-2xl text-[#f5c265] text-amber-glow"
              style={{ animationDelay: `${i * 35}ms` }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes boarding-fade {
          0% { opacity: 0; }
          15% { opacity: 1; }
          70% { opacity: 1; }
          100% { opacity: 0; }
        }
        .boarding-overlay {
          background: radial-gradient(ellipse at center, rgba(20,20,20,0.92) 0%, rgba(10,10,10,0.85) 100%);
          animation: boarding-fade 0.65s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
