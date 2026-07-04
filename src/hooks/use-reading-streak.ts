'use client'

import { useState, useEffect } from 'react'

const STORAGE_KEY = 'blogspace_streak'

export type StreakData = {
  currentStreak: number
  longestStreak: number
  totalVisits: number
  lastVisit: string | null
  todayVisited: boolean
}

const DEFAULT_STREAK: StreakData = {
  currentStreak: 0,
  longestStreak: 0,
  totalVisits: 0,
  lastVisit: null,
  todayVisited: false,
}

function loadStreak(): StreakData {
  if (typeof window === 'undefined') return DEFAULT_STREAK
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STREAK
    return JSON.parse(raw)
  } catch {
    return DEFAULT_STREAK
  }
}

function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

function daysBetween(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00')
  const db = new Date(b + 'T00:00:00')
  return Math.round((db.getTime() - da.getTime()) / (1000 * 60 * 60 * 24))
}

/** Hook to track consecutive-day reading streak in localStorage. */
export function useReadingStreak() {
  // Always start with the default (0) to ensure server/client match.
  // Update in useEffect after mount to avoid hydration mismatch.
  const [streak, setStreak] = useState<StreakData>(DEFAULT_STREAK)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Defer to avoid setState-in-effect cascading render lint
    const raf = requestAnimationFrame(() => {
      const data = loadStreak()
      const today = todayStr()
      if (data.todayVisited && data.lastVisit === today) {
        setStreak(data)
        setMounted(true)
        return
      }
      // record today's visit
      let newStreak = data.currentStreak
      if (data.lastVisit) {
        const gap = daysBetween(data.lastVisit, today)
        if (gap === 1) {
          newStreak = data.currentStreak + 1
        } else if (gap > 1) {
          newStreak = 1
        } else if (gap === 0) {
          newStreak = Math.max(1, data.currentStreak)
        }
      } else {
        newStreak = 1
      }
      const updated: StreakData = {
        currentStreak: newStreak,
        longestStreak: Math.max(data.longestStreak, newStreak),
        totalVisits: data.totalVisits + 1,
        lastVisit: today,
        todayVisited: true,
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      } catch {
        /* ignore */
      }
      setStreak(updated)
      setMounted(true)
    })
    return () => cancelAnimationFrame(raf)
  }, [])

  return { ...streak, mounted }
}
