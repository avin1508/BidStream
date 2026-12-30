const pad = (number) => String(number).padStart(2, '0')

// 93784000 → "1d 02:03:04". Rounds up, so "00:00:00" means the time is really over.
export function formatCountdown(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const time = `${pad(hours)}:${pad(minutes)}:${pad(totalSeconds % 60)}`
  return days > 0 ? `${days}d ${time}` : time
}

export function formatTimeAgo(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

// Shown in the viewer's own time zone.
export function formatDateTime(isoString) {
  return dateTimeFormatter.format(new Date(isoString))
}
