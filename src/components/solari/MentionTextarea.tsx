'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { api } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { cn } from '@/lib/utils'

type MentionUser = { id: string; name: string; avatarUrl: string | null }

/**
 * MentionTextarea — a Solari-styled textarea with @mention autocomplete.
 * When the user types "@", shows a dropdown of matching users. Selecting
 * one inserts "@name " into the text. Mentions are rendered as amber
 * links when displayed.
 */
export function MentionTextarea({
  value,
  onChange,
  placeholder,
  rows = 3,
  autoFocus,
  className,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
  autoFocus?: boolean
  className?: string
}) {
  const { navigate } = useRouter()
  const taRef = useRef<HTMLTextAreaElement>(null)
  const [mentionQuery, setMentionQuery] = useState<string | null>(null)
  const [mentionStart, setMentionStart] = useState(0)
  const [users, setUsers] = useState<MentionUser[]>([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 })

  // Search users when mention query changes
  useEffect(() => {
    if (mentionQuery === null) return
    if (mentionQuery.length === 0) {
      // defer to avoid setState-in-effect lint
      const raf = requestAnimationFrame(() => setUsers([]))
      return () => cancelAnimationFrame(raf)
    }
    const t = setTimeout(() => {
      api.searchUsers(mentionQuery).then((r) => {
        setUsers(r.users)
        setActiveIdx(0)
      }).catch(() => {})
    }, 150)
    return () => clearTimeout(t)
  }, [mentionQuery])

  const checkForMention = useCallback(() => {
    const ta = taRef.current
    if (!ta) return
    const pos = ta.selectionStart
    const text = ta.value.slice(0, pos)
    // find the last @ that's preceded by whitespace or start
    const atIdx = text.lastIndexOf('@')
    if (atIdx === -1) {
      setMentionQuery(null)
      return
    }
    // check char before @ is whitespace or start
    if (atIdx > 0 && !/\s/.test(text[atIdx - 1])) {
      setMentionQuery(null)
      return
    }
    const query = text.slice(atIdx + 1)
    // if query contains whitespace, cancel mention
    if (/\s/.test(query)) {
      setMentionQuery(null)
      return
    }
    setMentionStart(atIdx)
    setMentionQuery(query)
    // position dropdown near cursor (approximate)
    setDropdownPos({ top: ta.offsetTop + ta.offsetHeight + 4, left: ta.offsetLeft + 20 })
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
    setTimeout(checkForMention, 0)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (mentionQuery !== null && users.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIdx((i) => (i + 1) % users.length)
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIdx((i) => (i - 1 + users.length) % users.length)
        return
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault()
        insertMention(users[activeIdx])
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        setMentionQuery(null)
        return
      }
    }
  }

  const insertMention = (user: MentionUser) => {
    const ta = taRef.current
    if (!ta) return
    const before = value.slice(0, mentionStart)
    const after = value.slice(ta.selectionStart)
    const insert = `@${user.name} `
    const newValue = before + insert + after
    onChange(newValue)
    setMentionQuery(null)
    // restore cursor after the mention
    const newCursor = before.length + insert.length
    setTimeout(() => {
      ta.focus()
      ta.setSelectionRange(newCursor, newCursor)
    }, 0)
  }

  const showDropdown = mentionQuery !== null && users.length > 0

  return (
    <div className="relative">
      <textarea
        ref={taRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={() => setTimeout(() => setMentionQuery(null), 150)}
        placeholder={placeholder}
        rows={rows}
        autoFocus={autoFocus}
        className={cn('solari-input w-full px-3 py-2.5 text-sm resize-y leading-relaxed', className)}
      />
      {showDropdown && (
        <div
          className="absolute z-50 display-panel !bg-[#0a0a0a] min-w-[200px] max-w-[280px] py-1"
          style={{ top: dropdownPos.top, left: dropdownPos.left }}
        >
          <div className="px-2 py-1 text-[0.5rem] text-amber-dim tracking-widest uppercase border-b border-[#2a2a2a]">
            MENTION CONDUCTOR
          </div>
          {users.map((u, i) => (
            <button
              key={u.id}
              onMouseDown={(e) => { e.preventDefault(); insertMention(u) }}
              onMouseEnter={() => setActiveIdx(i)}
              className={cn(
                'w-full flex items-center gap-2 px-2 py-1.5 text-left transition-colors',
                i === activeIdx ? 'bg-[#241d0a]' : 'hover:bg-[#1c1c1c]',
              )}
            >
              {u.avatarUrl ? (
                <img src={u.avatarUrl} alt={u.name} className="w-5 h-5 solari-avatar object-cover" />
              ) : (
                <span className="w-5 h-5 digit-housing flex items-center justify-center text-[0.5rem] text-[#e8a840]">
                  {u.name.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="text-[0.7rem] text-[#e8a840]">@{u.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * RenderCommentText — renders comment text with @mentions highlighted as
 * amber links that navigate to the mentioned user's profile.
 */
export function RenderCommentText({ text }: { text: string }) {
  const { navigate } = useRouter()
  // split by @mentions (word characters after @)
  const parts = text.split(/(@[\w]+)/g)
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('@') && part.length > 1) {
          const name = part.slice(1)
          return (
            <button
              key={i}
              onClick={async () => {
                // search for the user by name, then navigate
                try {
                  const res = await api.searchUsers(name)
                  if (res.users.length > 0) {
                    navigate({ name: 'author', id: res.users[0].id })
                  }
                } catch {
                  /* ignore */
                }
              }}
              className="text-[#f5c265] text-amber-glow hover:underline underline-offset-2"
            >
              {part}
            </button>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </>
  )
}
