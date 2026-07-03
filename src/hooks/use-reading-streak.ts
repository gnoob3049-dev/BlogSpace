'use client'

import { useState, useCallback } from 'react'

const STORAGE_KEY = 'blogspace_streak'
const MAX_STORE = 30 // keep last 30 days

export type StreakData = {
  currentStreak: number
  longestStreak: number
  totalVisits: number
  lastVisit: string | null
  todayVisited: boolean
}

function loadStreak(): StreakData {
  if (typeof window === 'undefined') {
    return { currentStreak: 0, longestStreak: 0, totalVisits: 0, lastVisit: null, todayVisited: false }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { currentStreak: 0, longestStreak: 0, totalVisits: 0, lastVisit: null, todayVisited: false }
    return JSON.parse(raw)
  } catch {
    return { currentStreak: 0, longestStreak: 0, totalVisits: 0, lastVisit: null, todayVisited: false }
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
  const [streak, setStreak] = useState<StreakData>(() => {
    const data = loadStreak()
    const today = todayStr()
    if (data.todayVisited && data.lastVisit === today) {
      return data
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
    return updated
  })

  return streak
}
