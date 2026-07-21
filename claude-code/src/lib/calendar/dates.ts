// Small date helpers. Weeks start on Monday to match the reference design.

export function startOfDay(d: Date): Date {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

export function addMonths(d: Date, n: number): Date {
  const x = new Date(d)
  x.setMonth(x.getMonth() + n)
  return x
}

/** Monday 00:00 of the week containing `d`. */
export function startOfWeek(d: Date): Date {
  const x = startOfDay(d)
  const mondayIndex = (x.getDay() + 6) % 7 // Mon=0 … Sun=6
  return addDays(x, -mondayIndex)
}

export function startOfMonth(d: Date): Date {
  const x = startOfDay(d)
  x.setDate(1)
  return x
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function isToday(d: Date): boolean {
  return isSameDay(d, new Date())
}

/** 7 day-start Dates for the week containing `d`. */
export function weekDays(d: Date): Date[] {
  const start = startOfWeek(d)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

/** 6x7 grid of day-start Dates covering the month containing `d`. */
export function monthGrid(d: Date): Date[] {
  const gridStart = startOfWeek(startOfMonth(d))
  return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

/** "Jul 13 – 19, 2026" (same month) or "Jun 29 – Jul 5, 2026" (spanning). */
export function formatWeekRange(d: Date): string {
  const start = startOfWeek(d)
  const end = addDays(start, 6)
  const sM = MONTHS[start.getMonth()]
  const eM = MONTHS[end.getMonth()]
  const yr = end.getFullYear()
  if (start.getMonth() === end.getMonth()) {
    return `${sM} ${start.getDate()} – ${end.getDate()}, ${yr}`
  }
  return `${sM} ${start.getDate()} – ${eM} ${end.getDate()}, ${yr}`
}

export function formatMonthTitle(d: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(d)
}

/** "9:30 AM" */
export function formatTime(d: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(d)
}

/** "2 PM" hour label for the grid gutter. */
export function formatHourLabel(hour: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12
  const suffix = hour < 12 ? 'AM' : 'PM'
  return `${h12} ${suffix}`
}
