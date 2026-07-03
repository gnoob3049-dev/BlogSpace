'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from '@/store/router'
import { useAuth, isAuthor, isAdmin } from '@/store/auth'
import { Keyboard, X } from 'lucide-react'

/**
 * useKeyboardShortcuts — listens for `g` + key sequences to navigate.
 * Shortcuts:
 *   g h → Home, g d → Discover, g s → Saved, g m → Station Map
 *   g w → Write (author), g t → Stats (author), g a → Admin (admin)
 *   g l → Login, g p → Profile, g c → Conductors (leaderboard), ? → Help
 */
const SHORTCUTS: { key: string; label: string; route: Parameters<ReturnType<typeof useRouter>['navigate']>[0]; allowed?: (user: ReturnType<typeof useAuth>['user']) => boolean }[] = [
  { key: 'h', label: 'Home', route: { name: 'home' } },
  { key: 'd', label: 'Discover', route: { name: 'discover' } },
  { key: 'm', label: 'Station Map', route: { name: 'sitemap' } },
  { key: 'c', label: 'Conductors', route: { name: 'leaderboard' } },
  { key: 's', label: 'Saved', route: { name: 'bookmarks' } },
  { key: 'w', label: 'Write', route: { name: 'write' }, allowed: (u) => isAuthor(u) },
  { key: 't', label: 'Stats', route: { name: 'dashboard' }, allowed: (u) => isAuthor(u) },
  { key: 'a', label: 'Admin', route: { name: 'admin' }, allowed: (u) => isAdmin(u) },
  { key: 'p', label: 'Profile', route: { name: 'profile' } },
  { key: 'l', label: 'Login', route: { name: 'login' } },
]

export function useKeyboardShortcuts() {
  const { navigate } = useRouter()
  const { user } = useAuth()
  const [showHelp, setShowHelp] = useState(false)
  const [pendingG, setPendingG] = useState(false)

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      // ignore if typing in an input/textarea
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return
      if (e.metaKey || e.ctrlKey || e.altKey) return

      // help overlay
      if (e.key === '?') {
        e.preventDefault()
        setShowHelp((s) => !s)
        setPendingG(false)
        return
      }
      if (e.key === 'Escape') {
        setShowHelp(false)
        setPendingG(false)
        return
      }

      if (pendingG) {
        const shortcut = SHORTCUTS.find((s) => s.key === e.key.toLowerCase())
        if (shortcut) {
          if (!shortcut.allowed || shortcut.allowed(user)) {
            e.preventDefault()
            navigate(shortcut.route)
          }
        }
        setPendingG(false)
      } else if (e.key.toLowerCase() === 'g') {
        e.preventDefault()
        setPendingG(true)
        // reset pending after 800ms if no second key
        setTimeout(() => setPendingG(false), 800)
      }
    },
    [pendingG, navigate, user],
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  return { showHelp, setShowHelp, pendingG }
}

/** Help overlay component showing all shortcuts */
export function KeyboardHelpOverlay({ show, onClose }: { show: boolean; onClose: () => void }) {
  const { user } = useAuth()
  if (!show) return null

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      style={{ background: 'rgba(10,10,10,0.85)', backdropFilter: 'blur(2px)' }}
      onClick={onClose}
    >
      <DisplayPanel onClick={(e) => e.stopPropagation()} className="max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-[#f5c265] text-amber-glow" />
            <span className="text-[0.7rem] tracking-[0.25em] text-[#f5c265] text-amber-glow uppercase">
              Keyboard Shortcuts
            </span>
          </div>
          <button onClick={onClose} className="flap-button !p-1.5" aria-label="Close">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-1.5">
          {SHORTCUTS.filter((s) => !s.allowed || s.allowed(user)).map((s) => (
            <div key={s.key} className="flex items-center justify-between py-1.5 border-b border-[#2a2a2a] last:border-b-0">
              <span className="text-[0.7rem] text-[#c9a452]">{s.label}</span>
              <div className="flex items-center gap-1">
                <kbd className="digit-housing px-1.5 py-0.5 text-[0.55rem] text-[#f5c265] tracking-widest">G</kbd>
                <span className="text-amber-dim text-[0.5rem]">+</span>
                <kbd className="digit-housing px-1.5 py-0.5 text-[0.55rem] text-[#f5c265] tracking-widest uppercase">
                  {s.key}
                </kbd>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between py-1.5">
            <span className="text-[0.7rem] text-[#c9a452]">Toggle this help</span>
            <kbd className="digit-housing px-1.5 py-0.5 text-[0.55rem] text-[#f5c265] tracking-widest">?</kbd>
          </div>
        </div>
        <p className="text-[0.55rem] text-amber-dim tracking-widest mt-4 text-center uppercase">
          Press ESC or click outside to close
        </p>
      </DisplayPanel>
    </div>
  )
}

// inline import to avoid circular deps
import { DisplayPanel } from '@/components/solari/DisplayPanel'
