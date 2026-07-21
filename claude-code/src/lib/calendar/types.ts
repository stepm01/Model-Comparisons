export type EventCategory = 'meeting' | 'calendar'

export type CalendarEvent = {
  id: string
  title: string
  /** Event start (local time). */
  start: Date
  /** Event end (local time). */
  end: Date
  /** All-day events render in the all-day strip, not the hourly grid. */
  allDay: boolean
  /** Derived: has attendees => "meeting", otherwise "calendar". */
  category: EventCategory
  /** Optional source calendar color hint. */
  location?: string
}

export type CalendarView = 'week' | 'month'

export type CalendarStatus =
  | 'ready' // events loaded (mock or real)
  | 'loading' // fetch in flight
  | 'needs-auth' // real mode, not yet connected
  | 'error'
