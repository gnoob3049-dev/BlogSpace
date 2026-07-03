/** Estimate reading time in minutes from markdown content (~200 wpm). */
export function readingTime(content: string): number {
  const words = content
    .replace(/[#>*`_~\-\[\]!]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

/** Convert a heading text to a URL-safe slug for anchor links. */
export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
}

/** Format a date like a departure board entry: "14:32 · 03 NOV" */
export function dateBoard(iso: string | Date) {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const day = d.toLocaleDateString('en-GB', { day: '2-digit' })
  const month = d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase()
  return `${time} · ${day} ${month}`
}

/** Long form date for profile pages */
export function dateLong(iso: string | Date) {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
}
