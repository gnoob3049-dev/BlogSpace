'use client'

import { useEffect, useState } from 'react'
import { DisplayPanel, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapScramble } from '@/components/solari/FlapText'
import { BookOpen, RefreshCw } from 'lucide-react'

const TRANSIT_WORDS = [
  { word: 'DEPARTURE', def: 'The act of leaving a station; the scheduled time a service begins its journey.' },
  { word: 'PLATFORM', def: 'The raised area where passengers board or alight from a train.' },
  { word: 'CONDUCTOR', def: 'The official responsible for the safety and operation of a train service.' },
  { word: 'TERMINUS', def: 'The final station on a line where all passengers must disembark.' },
  { word: 'JUNCTION', def: 'A point where two or more rail lines intersect or diverge.' },
  { word: 'BUFFER', def: 'A device at the end of a track to absorb the impact of arriving trains.' },
  { word: 'FLAP', def: 'A single rotating tile on a split-flap display showing one character at a time.' },
  { word: 'SCHEDULE', def: 'The published timetable of all departures and arrivals at a station.' },
  { word: 'BERTH', def: 'A designated stopping position for a train at a platform.' },
  { word: 'GATE', def: 'The numbered entry point through which passengers pass to reach their platform.' },
  { word: 'TRANSIT', def: 'The passage of people or goods from one place to another.' },
  { word: 'ARRIVAL', def: 'The scheduled time a service reaches its destination station.' },
  { word: 'EXPRESS', def: 'A service that runs faster by skipping intermediate stops.' },
  { word: 'LOCAL', def: 'A service that stops at every station along its route.' },
]

/** Deterministic daily word based on the date. */
function getDailyWord() {
  const now = new Date()
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000)
  return TRANSIT_WORDS[dayOfYear % TRANSIT_WORDS.length]
}

/**
 * WordOfTheDay — a Solari-style board tile showing a transit vocabulary
 * word and its definition. Rotates daily (deterministic by date).
 */
export function WordOfTheDay() {
  const [word, setWord] = useState(getDailyWord())
  const [shuffling, setShuffling] = useState(false)

  const shuffle = () => {
    setShuffling(true)
    setTimeout(() => {
      const next = TRANSIT_WORDS[Math.floor(Math.random() * TRANSIT_WORDS.length)]
      setWord(next)
      setShuffling(false)
    }, 600)
  }

  return (
    <DisplayPanel className="p-4 sm:p-5 crt-scanlines relative overflow-hidden">
      <div className="flex items-center gap-3 mb-3">
        <BookOpen className="w-4 h-4 text-[#f5c265] text-amber-glow" />
        <span className="text-[0.6rem] tracking-[0.25em] text-[#f5c265] text-amber-glow uppercase">Word of the Day</span>
        <StatusDot label="" className="!ml-0" />
        <div className="flex-1" />
        <button
          onClick={shuffle}
          disabled={shuffling}
          className="flap-button !px-2 !py-1 text-[0.5rem] uppercase tracking-widest !text-amber-dim hover:!text-[#e8a840]"
          aria-label="Shuffle word"
        >
          <RefreshCw className={`w-3 h-3 ${shuffling ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">SHUFFLE</span>
        </button>
      </div>
      <div className="text-center py-2">
        <div
          key={word.word}
          className={`text-2xl sm:text-3xl text-[#f5c265] text-amber-glow tracking-[0.15em] mb-3 ${shuffling ? 'scramble-flicker' : 'flap-flip-in'}`}
        >
          {shuffling ? (
            <FlapScramble text={word.word} duration={500} />
          ) : (
            word.word
          )}
        </div>
        <p className="text-[#c9a452] text-xs leading-relaxed max-w-md mx-auto">
          {word.def}
        </p>
      </div>
    </DisplayPanel>
  )
}
