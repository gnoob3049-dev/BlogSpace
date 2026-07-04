'use client'

import { useState, useCallback, useEffect } from 'react'

const STORAGE_KEY = 'blogspace_recently_viewed'
const MAX_ITEMS = 6

export type RecentPost = {
  id: string
  title: string
  category: string
  coverImage: string | null
  authorName: string
  viewedAt: number
}

/** Hook to manage recently viewed posts in localStorage. */
export function useRecentlyViewed() {
  // Always start with empty array (server/client match).
  // Load from localStorage in useEffect after mount.
  const [recent, setRecent] = useState<RecentPost[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Defer to avoid setState-in-effect cascading render lint
    const raf = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) setRecent(JSON.parse(raw))
      } catch {
        /* ignore */
      }
      setMounted(true)
    })
    return () => cancelAnimationFrame(raf)
  }, [])

  const addRecent = useCallback((post: Omit<RecentPost, 'viewedAt'>) => {
    setRecent((prev) => {
      const filtered = prev.filter((p) => p.id !== post.id)
      const next = [{ ...post, viewedAt: Date.now() }, ...filtered].slice(0, MAX_ITEMS)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const clearRecent = useCallback(() => {
    setRecent([])
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  return { recent, addRecent, clearRecent, mounted }
}
