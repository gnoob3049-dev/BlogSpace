'use client'

import { create } from 'zustand'

/**
 * A lightweight state-based router. The sandbox only exposes the `/`
 * route, so all navigation is handled in-memory here. The route shape is
 * intentionally simple:
 *   { name: 'home' }
 *   { name: 'post', id }
 *   { name: 'write' }
 *   { name: 'edit', id }
 *   { name: 'author', id }
 *   { name: 'login' }
 *   { name: 'register' }
 *   { name: 'admin' }
 *   { name: 'profile' }   // current user profile edit
 *   { name: 'bookmarks' } // saved reading list
 *   { name: 'dashboard' } // author engagement dashboard
 *   { name: 'discover' }  // discovery / browse page
 *   { name: 'sitemap' }   // station map visual sitemap
 *   { name: 'leaderboard' } // author leaderboard
 */
export type Route =
  | { name: 'home' }
  | { name: 'post'; id: string }
  | { name: 'write' }
  | { name: 'edit'; id: string }
  | { name: 'author'; id: string }
  | { name: 'login' }
  | { name: 'register' }
  | { name: 'admin' }
  | { name: 'profile' }
  | { name: 'bookmarks' }
  | { name: 'dashboard' }
  | { name: 'discover' }
  | { name: 'sitemap' }
  | { name: 'leaderboard' }

type RouterState = {
  route: Route
  navigate: (r: Route) => void
}

export const useRouter = create<RouterState>((set) => ({
  route: { name: 'home' },
  navigate: (r) => {
    set({ route: r })
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  },
}))
