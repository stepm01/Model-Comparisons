import type { CalendarEvent } from '../../lib/calendar/types'
import { isSameDay, isToday, monthGrid } from '../../lib/calendar/dates'

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

type MonthViewProps = {
  cursor: Date
  events: CalendarEvent[]
}

export function MonthView({ cursor, events }: MonthViewProps) {
  const cells = monthGrid(cursor)
  const month = cursor.getMonth()

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Weekday header */}
      <div className="grid grid-cols-7 border-b border-[#ececec]">
        {DAY_LABELS.map((d) => (
          <div
            key={d}
            className="px-2 py-2 text-[10px] font-medium uppercase tracking-wide text-[#9a978f]"
          >
            {d}
          </div>
        ))}
      </div>

      {/* 6 weeks */}
      <div className="grid flex-1 grid-cols-7 grid-rows-6">
        {cells.map((day, i) => {
          const inMonth = day.getMonth() === month
          const dayEvents = events.filter((e) => isSameDay(e.start, day))
          return (
            <div
              key={i}
              className={`min-h-0 border-b border-l border-[#f0eee8] p-1.5 ${
                i % 7 === 0 ? 'border-l-0' : ''
              } ${inMonth ? '' : 'bg-[#faf9f5]'}`}
            >
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[12px] ${
                  isToday(day)
                    ? 'bg-[#1c1c1c] font-semibold text-white'
                    : inMonth
                      ? 'text-[#1c1c1c]'
                      : 'text-[#c4c1b8]'
                }`}
              >
                {day.getDate()}
              </div>
              <div className="mt-1 space-y-0.5">
                {dayEvents.slice(0, 3).map((e) => (
                  <div
                    key={e.id}
                    className={`truncate rounded px-1 py-0.5 text-[10px] leading-tight ${
                      e.category === 'meeting'
                        ? 'bg-[#dfeae0] text-[#2f4636]'
                        : 'bg-[#e7e5de] text-[#4a463d]'
                    }`}
                    title={e.title}
                  >
                    {e.title}
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="px-1 text-[10px] text-[#9a978f]">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
