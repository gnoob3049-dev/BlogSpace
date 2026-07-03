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
