import { useMemo, useState } from 'react'
import { Card } from '../components/Card'
import type { CalendarView } from '../lib/calendar/types'
import {
  addDays,
  addMonths,
  formatMonthTitle,
  formatWeekRange,
  monthGrid,
  startOfWeek,
} from '../lib/calendar/dates'
import { USE_MOCK, useCalendar } from '../lib/calendar/useCalendar'
import { WeekView } from './calendar/WeekView'
import { MonthView } from './calendar/MonthView'

export function CalendarWidget() {
  const [view, setView] = useState<CalendarView>('week')
  const [cursor, setCursor] = useState(() => new Date())

  // Visible date range drives the data fetch and the summary counts.
  const [rangeStart, rangeEnd] = useMemo<[Date, Date]>(() => {
    if (view === 'week') {
      const start = startOfWeek(cursor)
      return [start, addDays(start, 7)]
    }
    const cells = monthGrid(cursor)
    return [cells[0], addDays(cells[cells.length - 1], 1)]
  }, [view, cursor])

  const { events, status, error, connectCalendar } = useCalendar(
    rangeStart,
    rangeEnd,
  )

  const counts = useMemo(() => {
    const meetings = events.filter((e) => e.category === 'meeting').length
    return { total: events.length, meetings, calendar: events.length - meetings }
  }, [events])

  const step = (dir: -1 | 1) =>
    setCursor((c) => (view === 'week' ? addDays(c, dir * 7) : addMonths(c, dir)))

  const rangeLabel =
    view === 'week' ? formatWeekRange(cursor) : formatMonthTitle(cursor)

  return (
    <Card variant="outlined" className="min-h-[520px]">
      {/* Header row: label + view toggle + nav */}
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a978f]">
          Calendar
        </h2>
        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-lg bg-[#f0eee8] p-0.5 text-[13px] font-medium">
            {(['week', 'month'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-md px-2.5 py-1 capitalize transition-colors ${
                  view === v
                    ? 'bg-white text-[#1c1c1c] shadow-sm'
                    : 'text-[#9a978f] hover:text-[#1c1c1c]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => step(-1)}
              aria-label="Previous"
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#6b6960] hover:bg-[#f0eee8]"
            >
              ‹
            </button>
            <button
              onClick={() => setCursor(new Date())}
              className="rounded-md border border-[#e9e7e0] px-2.5 py-1 text-[13px] font-medium text-[#1c1c1c] hover:bg-[#f0eee8]"
            >
              Today
            </button>
            <button
              onClick={() => step(1)}
              aria-label="Next"
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#6b6960] hover:bg-[#f0eee8]"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Range + summary */}
      <div className="flex items-center justify-between px-5 pb-3">
        <h3 className="text-lg font-semibold text-[#1c1c1c]">{rangeLabel}</h3>
        <div className="flex items-center gap-3 text-[13px] text-[#8c8a85]">
          <span>
            {counts.total} {counts.total === 1 ? 'event' : 'events'}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#5b7a63]" />
            {counts.meetings} meetings
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#c4c1b8]" />
            {counts.calendar} calendar
          </span>
        </div>
      </div>

      {/* Body */}
      {status === 'needs-auth' && !USE_MOCK ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
          <p className="text-sm text-[#8c8a85]">
            Connect your Google Calendar to see real events.
          </p>
          <button
            onClick={connectCalendar}
            className="rounded-lg bg-[#1c1c1c] px-4 py-2 text-sm font-medium text-white hover:bg-black"
          >
            Connect Google Calendar
          </button>
        </div>
      ) : status === 'error' ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
          <p className="text-sm text-red-600">{error ?? 'Something went wrong'}</p>
          <button
            onClick={connectCalendar}
            className="rounded-lg border border-[#e9e7e0] px-4 py-2 text-sm font-medium text-[#1c1c1c] hover:bg-[#f0eee8]"
          >
            Retry
          </button>
        </div>
      ) : view === 'week' ? (
        <WeekView cursor={cursor} events={events} />
      ) : (
        <MonthView cursor={cursor} events={events} />
      )}
    </Card>
  )
}
