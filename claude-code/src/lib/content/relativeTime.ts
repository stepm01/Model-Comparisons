/** Compact relative time like X uses: "now", "5m", "3h", "2d", or "Jul 12". */
export function relativeTime(iso: string, now: Date = new Date()): string {
  const then = new Date(iso)
  const secs = Math.floor((now.getTime() - then.getTime()) / 1000)
  if (secs < 45) return 'now'
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d`
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(then)
}
