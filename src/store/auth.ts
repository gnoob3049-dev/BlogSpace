'use client'

import { create } from 'zustand'
import type { SessionUser } from '@/lib/api/client'

type AuthState = {
  user: SessionUser | null
  loading: boolean
  hydrated: boolean
  setUser: (u: SessionUser | null) => void
  setLoading: (b: boolean) => void
  hydrate: () => Promise<void>
  logout: () => Promise<void>
}

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  hydrated: false,
  setUser: (u) => set({ user: u }),
  setLoading: (b) => set({ loading: b }),
  hydrate: async () => {
    if (get().hydrated) return
    set({ loading: true })
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' })
      const data = await res.json()
      set({ user: data.user ?? null })
    } catch {
      set({ user: null })
    } finally {
      set({ loading: false, hydrated: true })
    }
  },
  logout: async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    } catch {
      /* ignore */
    }
    set({ user: null })
  },
}))

/** Convenience helpers */
export const isAuthor = (u: SessionUser | null) => u?.role === 'author' || u?.role === 'admin'
export const isAdmin = (u: SessionUser | null) => u?.role === 'admin'
