import { useEffect, useRef } from 'react'
import type { CalendarEvent } from '../../lib/calendar/types'
import {
  formatHourLabel,
  formatTime,
  isSameDay,
  isToday,
  weekDays,
} from '../../lib/calendar/dates'

const HOUR_HEIGHT = 48 // px per hour
const HOURS = Array.from({ length: 24 }, (_, i) => i)
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

type WeekViewProps = {
  cursor: Date
  events: CalendarEvent[]
}

function eventStyle(e: CalendarEvent): React.CSSProperties {
  const startMin = e.start.getHours() * 60 + e.start.getMinutes()
  const endMin = e.end.getHours() * 60 + e.end.getMinutes()
  const top = (startMin / 60) * HOUR_HEIGHT
  const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 18)
  return { top, height }
}

export function WeekView({ cursor, events }: WeekViewProps) {
  const days = weekDays(cursor)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Open scrolled to ~8 AM so daytime is visible without hunting.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 8 * HOUR_HEIGHT
  }, [])

  const timed = events.filter((e) => !e.allDay)

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Day headers */}
      <div className="grid grid-cols-[48px_repeat(7,1fr)] border-b border-[#ececec]">
        <div />
        {days.map((d, i) => (
          <div
            key={i}
            className={`px-1 py-2 text-center ${
              isToday(d) ? 'text-[#1c1c1c]' : 'text-[#9a978f]'
            }`}
          >
            <div className="text-[10px] font-medium uppercase tracking-wide">
              {DAY_LABELS[i]}
            </div>
            <div
              className={`mx-auto mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-[13px] font-semibold ${
                isToday(d) ? 'bg-[#1c1c1c] text-white' : 'text-[#1c1c1c]'
              }`}
            >
              {d.getDate()}
            </div>
          </div>
        ))}
      </div>

      {/* Scrollable hourly grid */}
      <div ref={scrollRef} className="relative flex-1 overflow-y-auto">
        <div className="grid grid-cols-[48px_repeat(7,1fr)]">
          {/* Hour gutter */}
          <div className="relative">
            {HOURS.map((h) => (
              <div
                key={h}
                className="relative border-b border-transparent text-right"
                style={{ height: HOUR_HEIGHT }}
              >
                <span className="absolute -top-1.5 right-1.5 text-[10px] text-[#b8b5ad]">
                  {h === 0 ? '' : formatHourLabel(h)}
                </span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day, di) => {
            const dayEvents = timed.filter((e) => isSameDay(e.start, day))
            return (
              <div
                key={di}
                className={`relative border-l border-[#f0eee8] ${
                  isToday(day) ? 'bg-[#f6f4ee]' : ''
                }`}
              >
                {HOURS.map((h) => (
                  <div
                    key={h}
                    className="border-b border-[#f0eee8]"
                    style={{ height: HOUR_HEIGHT }}
                  />
                ))}
                {dayEvents.map((e) => (
                  <div
                    key={e.id}
                    className={`absolute left-0.5 right-0.5 overflow-hidden rounded-md px-1.5 py-1 text-[11px] leading-tight ${
                      e.category === 'meeting'
                        ? 'bg-[#dfeae0] text-[#2f4636]'
                        : 'bg-[#e7e5de] text-[#4a463d]'
                    }`}
                    style={eventStyle(e)}
                    title={`${e.title} · ${formatTime(e.start)}`}
                  >
                    <div className="truncate font-medium">{e.title}</div>
                    <div className="truncate opacity-70">
                      {formatTime(e.start)}
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
