'use client'

import { Heading1, Heading2, Bold, Italic, List, ListOrdered, Code, Quote, Link as LinkIcon, Strikethrough } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToolbarProps = {
  value: string
  onChange: (v: string) => void
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
}

type Action = {
  id: string
  label: string
  icon: React.ReactNode
  apply: (selected: string, before: string, after: string) => { text: string; selectFrom: number; selectTo: number }
}

const actions: Action[] = [
  {
    id: 'h1',
    label: 'Heading 1',
    icon: <Heading1 className="w-3.5 h-3.5" />,
    apply: (sel, before, _after) => {
      const text = `# ${sel || 'Heading'}`
      return { text, selectFrom: before.length + 2, selectTo: before.length + text.length }
    },
  },
  {
    id: 'h2',
    label: 'Heading 2',
    icon: <Heading2 className="w-3.5 h-3.5" />,
    apply: (sel, before, _after) => {
      const text = `## ${sel || 'Subheading'}`
      return { text, selectFrom: before.length + 3, selectTo: before.length + text.length }
    },
  },
  {
    id: 'bold',
    label: 'Bold',
    icon: <Bold className="w-3.5 h-3.5" />,
    apply: (sel, before, _after) => {
      const text = `**${sel || 'bold text'}**`
      return { text, selectFrom: before.length + 2, selectTo: before.length + text.length - 2 }
    },
  },
  {
    id: 'italic',
    label: 'Italic',
    icon: <Italic className="w-3.5 h-3.5" />,
    apply: (sel, before, _after) => {
      const text = `*${sel || 'italic text'}*`
      return { text, selectFrom: before.length + 1, selectTo: before.length + text.length - 1 }
    },
  },
  {
    id: 'strike',
    label: 'Strikethrough',
    icon: <Strikethrough className="w-3.5 h-3.5" />,
    apply: (sel, before, _after) => {
      const text = `~~${sel || 'strikethrough'}~~`
      return { text, selectFrom: before.length + 2, selectTo: before.length + text.length - 2 }
    },
  },
  {
    id: 'list',
    label: 'Bullet list',
    icon: <List className="w-3.5 h-3.5" />,
    apply: (sel, before, _after) => {
      const text = sel
        ? sel.split('\n').map((l) => `- ${l}`).join('\n')
        : '- list item'
      return { text, selectFrom: before.length, selectTo: before.length + text.length }
    },
  },
  {
    id: 'olist',
    label: 'Numbered list',
    icon: <ListOrdered className="w-3.5 h-3.5" />,
    apply: (sel, before, _after) => {
      const text = sel
        ? sel.split('\n').map((l, i) => `${i + 1}. ${l}`).join('\n')
        : '1. list item'
      return { text, selectFrom: before.length, selectTo: before.length + text.length }
    },
  },
  {
    id: 'quote',
    label: 'Blockquote',
    icon: <Quote className="w-3.5 h-3.5" />,
    apply: (sel, before, _after) => {
      const text = sel
        ? sel.split('\n').map((l) => `> ${l}`).join('\n')
        : '> quote'
      return { text, selectFrom: before.length, selectTo: before.length + text.length }
    },
  },
  {
    id: 'code',
    label: 'Inline code',
    icon: <Code className="w-3.5 h-3.5" />,
    apply: (sel, before, _after) => {
      const text = `\`${sel || 'code'}\``
      return { text, selectFrom: before.length + 1, selectTo: before.length + text.length - 1 }
    },
  },
  {
    id: 'link',
    label: 'Link',
    icon: <LinkIcon className="w-3.5 h-3.5" />,
    apply: (sel, before, _after) => {
      const text = `[${sel || 'link text'}](https://)`
      return { text, selectFrom: before.length + text.length - 9, selectTo: before.length + text.length - 1 }
    },
  },
]

export function MarkdownToolbar({ value, onChange, textareaRef }: ToolbarProps) {
  const applyAction = (action: Action) => {
    const ta = textareaRef.current
    if (!ta) return
    const start = ta.selectionStart
    const end = ta.selectionEnd
    const before = value.slice(0, start)
    const selected = value.slice(start, end)
    const after = value.slice(end)

    const result = action.apply(selected, before, after)
    const newValue = before + result.text + after
    onChange(newValue)

    // restore selection after React updates
    requestAnimationFrame(() => {
      ta.focus()
      ta.setSelectionRange(result.selectFrom, result.selectTo)
    })
  }

  return (
    <div className="flex items-center gap-1 flex-wrap p-2 border-b border-[#333] bg-[#0d0d0d]">
      {actions.map((a) => (
        <button
          key={a.id}
          type="button"
          onClick={() => applyAction(a)}
          title={a.label}
          aria-label={a.label}
          className={cn(
            'flap-button !p-1.5 !min-w-[28px] !h-7 flex items-center justify-center',
            '!text-[#8a6a28] hover:!text-[#e8a840] hover:!bg-[#1c1c1c]',
          )}
        >
          {a.icon}
        </button>
      ))}
    </div>
  )
}
