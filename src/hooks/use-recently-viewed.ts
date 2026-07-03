'use client'

import { useState, useCallback } from 'react'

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
  // lazy init from localStorage — avoids setState-in-effect lint error
  const [recent, setRecent] = useState<RecentPost[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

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

  return { recent, addRecent, clearRecent }
}
