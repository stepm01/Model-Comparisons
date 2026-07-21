import { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type CalEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  color: { bg: string; border: string; text: string }; // hex values
  link: string | null;
};

type View = 'week' | 'month';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns the Sunday of the week containing `d`. */
function weekSunday(d: Date): Date {
  const out = new Date(d);
  out.setHours(0, 0, 0, 0);
  out.setDate(out.getDate() - out.getDay());
  return out;
}

/** Adds `days` days to a Date, returning a new Date. */
function addDays(d: Date, days: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + days);
  return out;
}

/** Formats a Date as YYYY-MM-DD using LOCAL time (avoids UTC-day mismatch for evening events). */
function isoDay(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Extract YYYY-MM-DD from an ISO event string without timezone conversion.
 *  "2026-07-12T19:00:00-07:00" → "2026-07-12" regardless of local TZ. */
function eventDay(isoStr: string): string {
  return isoStr.slice(0, 10);
}

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY_ABBR = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// Hours shown in week view: 7 AM – 10 PM
const HOURS = Array.from({ length: 16 }, (_, i) => i + 7);
const GRID_START_H = 7; // 7 AM
const PX_PER_HOUR = 64;

function formatHour(h: number) {
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour} ${ampm}`;
}

/** Parse ISO or date-only string → Date */
function parseDate(s: string): Date { return new Date(s); }

/** Extract fractional hour directly from the ISO string's HH:MM portion,
 *  bypassing timezone conversion so events render at their local clock time.
 *  "2026-07-13T09:30:00-07:00" → 9.5 regardless of the browser's own TZ. */
function isoToFractionalHour(isoStr: string): number {
  const m = isoStr.match(/T(\d{2}):(\d{2})/);
  if (!m) return 0;
  return parseInt(m[1], 10) + parseInt(m[2], 10) / 60;
}

/** Format a time string for display, extracting HH:MM from the ISO string. */
function formatEventTime(isoStr: string): string {
  const m = isoStr.match(/T(\d{2}):(\d{2})/);
  if (!m) return '';
  let h = parseInt(m[1], 10);
  const min = m[2];
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${min} ${ampm}`;
}

// ─── Main component ────────────────────────────────────────────────────────────

export function CalendarWidget() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [view, setView] = useState<View>('week');
  const [weekStart, setWeekStart] = useState<Date>(() => weekSunday(new Date()));
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch events whenever the visible range changes
  const fetchEvents = useCallback(async (start: Date, end: Date) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        start: start.toISOString(),
        end: end.toISOString(),
      });
      const res = await fetch(`/api/calendar/events?${params}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      const data = await res.json();
      setEvents(data.events ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let start: Date, end: Date;
    if (view === 'week') {
      start = weekStart;
      end = addDays(weekStart, 7);
    } else {
      // Full month + padding so we always fetch a 42-day window
      const first = new Date(weekStart.getFullYear(), weekStart.getMonth(), 1);
      const last = new Date(weekStart.getFullYear(), weekStart.getMonth() + 1, 0);
      start = addDays(first, -first.getDay());
      end = addDays(last, 6 - last.getDay() + 1);
    }
    fetchEvents(start, end);
  }, [view, weekStart, fetchEvents]);

  // Scroll to 8 AM on mount / view change
  useEffect(() => {
    if (view === 'week' && scrollRef.current) {
      scrollRef.current.scrollTop = (8 - GRID_START_H) * PX_PER_HOUR;
    }
  }, [view]);

  // ── Nav ──
  const goToday = () => setWeekStart(weekSunday(new Date()));
  const goPrev = () => {
    if (view === 'week') setWeekStart(d => addDays(d, -7));
    else setWeekStart(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };
  const goNext = () => {
    if (view === 'week') setWeekStart(d => addDays(d, 7));
    else setWeekStart(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  // ── Derived ──
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekEnd = addDays(weekStart, 6);

  const incompleteCount = events.filter(e => !e.allDay).length;

  // Header label
  const headerLabel = view === 'week'
    ? `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
    : `${MONTH_NAMES[weekStart.getMonth()]} ${weekStart.getFullYear()}`;

  // Stats
  const totalCount = events.length;
  const allDayCount = events.filter(e => e.allDay).length;
  const timedCount = totalCount - allDayCount;

  return (
    <div className="bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden shrink-0 h-[50%] min-h-[300px]">
      {/* ── Header ── */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <div className="text-gray-400 text-xs font-bold tracking-widest uppercase">CALENDAR</div>
        <div className="flex items-center gap-4">
          {/* View toggle */}
          <div className="bg-gray-100 rounded-md p-0.5 flex items-center">
            <button
              onClick={() => setView('week')}
              className={`px-3 py-1 text-xs font-bold rounded transition-colors ${view === 'week' ? 'text-gray-900 bg-white shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
            >
              Week
            </button>
            <button
              onClick={() => { setView('month'); setWeekStart(weekSunday(new Date())); }}
              className={`px-3 py-1 text-xs font-bold rounded transition-colors ${view === 'month' ? 'text-gray-900 bg-white shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
            >
              Month
            </button>
          </div>
          {/* Nav */}
          <div className="flex items-center gap-1">
            <button onClick={goPrev} className="p-1 text-gray-400 hover:text-gray-900 transition-colors rounded">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={goToday} className="px-2 text-xs font-semibold text-gray-700 hover:text-gray-900 transition-colors">
              Today
            </button>
            <button onClick={goNext} className="p-1 text-gray-400 hover:text-gray-900 transition-colors rounded">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Subheader ── */}
      <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between shrink-0">
        <h2 className="text-gray-900 font-bold text-sm">{headerLabel}</h2>
        <div className="flex items-center gap-3 text-xs text-gray-500 font-medium">
          {loading
            ? <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-400" />
            : error
              ? <span className="text-red-400">{error}</span>
              : <>
                  <span>{totalCount} {totalCount === 1 ? 'event' : 'events'}</span>
                  {timedCount > 0 && <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-teal-500" />{timedCount} timed</div>}
                  {allDayCount > 0 && <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-400" />{allDayCount} all-day</div>}
                </>
          }
        </div>
      </div>

      {/* ── Body ── */}
      {view === 'week' ? (
        <WeekView
          weekDays={weekDays}
          today={today}
          events={events}
          scrollRef={scrollRef}
        />
      ) : (
        <MonthView
          anchor={weekStart}
          today={today}
          events={events}
        />
      )}
    </div>
  );
}

// ─── Week View ────────────────────────────────────────────────────────────────

function WeekView({
  weekDays,
  today,
  events,
  scrollRef,
}: {
  weekDays: Date[];
  today: Date;
  events: CalEvent[];
  scrollRef: React.RefObject<HTMLDivElement>;
}) {
  // Filter only timed events
  const timedEvents = events.filter(e => !e.allDay);
  const allDayEvents = events.filter(e => e.allDay);

  // Map timed events to their day column (0=Sun..6=Sat)
  function eventsForDay(dayDate: Date) {
    const dayStr = isoDay(dayDate);
    return timedEvents.filter(e => eventDay(e.start) === dayStr);
  }

  function allDayForDay(dayDate: Date) {
    const dayStr = isoDay(dayDate);
    return allDayEvents.filter(e => {
      const s = eventDay(e.start);
      // GCal all-day end is exclusive (end = day after last day)
      const endDate = new Date(e.end);
      endDate.setDate(endDate.getDate() - 1);
      const eStr = isoDay(endDate);
      return dayStr >= s && dayStr <= eStr;
    });
  }

  function eventStyle(event: CalEvent) {
    const startH = isoToFractionalHour(event.start);
    const endH = isoToFractionalHour(event.end);
    const clampedStart = Math.max(startH, GRID_START_H);
    const clampedEnd = Math.min(endH, GRID_START_H + HOURS.length);
    return {
      top: `${(clampedStart - GRID_START_H) * PX_PER_HOUR}px`,
      height: `${Math.max((clampedEnd - clampedStart) * PX_PER_HOUR, 18)}px`,
    };
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* All-day row */}
      {allDayEvents.length > 0 && (
        <div className="flex border-b border-gray-100 shrink-0">
          <div className="w-16 shrink-0 py-1 text-[9px] text-gray-400 text-right pr-2 pt-2">all-day</div>
          <div className="flex-1 grid grid-cols-7">
            {weekDays.map((day, i) => (
              <div key={i} className="border-l border-gray-100 px-0.5 py-0.5 min-h-[24px]">
                {allDayForDay(day).map(e => (
                  <div key={e.id}
                    className="text-[9px] font-semibold px-1 py-0.5 rounded truncate"
                    style={{ backgroundColor: e.color.bg, color: e.color.text }}
                  >
                    {e.title}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="w-[14px] shrink-0" />
        </div>
      )}

      {/* Day headers */}
      <div className="flex border-b border-gray-100 pr-[14px] shrink-0">
        <div className="w-16 shrink-0" />
        <div className="flex-1 grid grid-cols-7">
          {weekDays.map((day, i) => {
            const isToday = isoDay(day) === isoDay(today);
            return (
              <div key={i} className="py-2 text-center border-l border-gray-100 flex flex-col items-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase">{DAY_ABBR[i]}</span>
                <span className={`text-sm font-semibold mt-0.5 w-6 h-6 flex items-center justify-center rounded-full ${
                  isToday ? 'bg-gray-900 text-white' : 'text-gray-900'
                }`}>
                  {day.getDate()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scrollable time grid */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="flex relative" style={{ height: `${HOURS.length * PX_PER_HOUR}px` }}>
          {/* Time labels */}
          <div className="w-16 shrink-0 relative z-10 bg-white">
            {HOURS.map(h => (
              <div key={h} style={{ height: `${PX_PER_HOUR}px` }} className="relative">
                <span className="absolute -top-2.5 right-2 text-[10px] font-medium text-gray-400">
                  {formatHour(h)}
                </span>
              </div>
            ))}
          </div>

          {/* Horizontal grid lines */}
          <div className="absolute inset-0 left-16 flex flex-col pointer-events-none">
            {HOURS.map(h => (
              <div key={h} style={{ height: `${PX_PER_HOUR}px` }} className="border-t border-gray-100 w-full" />
            ))}
          </div>

          {/* Day columns + events */}
          <div className="absolute inset-0 left-16 grid grid-cols-7">
            {weekDays.map((day, i) => (
              <div key={i} className="border-l border-gray-100 h-full relative">
                {eventsForDay(day).map(e => (
                  <a
                    key={e.id}
                    href={e.link ?? '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute left-0.5 right-0.5 rounded border px-1 py-0.5 text-[10px] font-semibold leading-tight overflow-hidden cursor-pointer hover:brightness-95 transition-all"
                    style={{ ...eventStyle(e), backgroundColor: e.color.bg, borderColor: e.color.border, color: e.color.text }}
                    title={e.title}
                  >
                    <span className="block truncate">{e.title}</span>
                    <span className="block text-[9px] opacity-70">
                      {formatEventTime(e.start)}
                    </span>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Month View ───────────────────────────────────────────────────────────────

function MonthView({
  anchor,
  today,
  events,
}: {
  anchor: Date;
  today: Date;
  events: CalEvent[];
}) {
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const gridStart = addDays(firstOfMonth, -firstOfMonth.getDay());

  // 6-row grid
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));

  function eventsOnDay(d: Date) {
    const ds = isoDay(d);
    return events.filter(e => {
      if (e.allDay) {
        const s = eventDay(e.start);
        const endD = new Date(e.end);
        endD.setDate(endD.getDate() - 1);
        return ds >= s && ds <= isoDay(endD);
      }
      return eventDay(e.start) === ds;
    });
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* Day-of-week header */}
      <div className="grid grid-cols-7 border-b border-gray-100 shrink-0">
        {DAY_ABBR.map(d => (
          <div key={d} className="py-1.5 text-center text-[10px] font-bold text-gray-400 uppercase">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex-1 grid grid-cols-7 grid-rows-6 min-h-0">
        {cells.map((cell, i) => {
          const isCurrentMonth = cell.getMonth() === month;
          const isToday = isoDay(cell) === isoDay(today);
          const dayEvents = eventsOnDay(cell);
          const MAX_VISIBLE = 3;
          return (
            <div
              key={i}
              className={`border-b border-r border-gray-100 p-1 min-h-0 overflow-hidden flex flex-col ${
                isCurrentMonth ? '' : 'bg-gray-50/60'
              }`}
            >
              <span className={`text-xs font-semibold mb-0.5 w-5 h-5 flex items-center justify-center rounded-full shrink-0 ${
                isToday
                  ? 'bg-gray-900 text-white'
                  : isCurrentMonth ? 'text-gray-800' : 'text-gray-300'
              }`}>
                {cell.getDate()}
              </span>
              <div className="flex flex-col gap-0.5 overflow-hidden">
                {dayEvents.slice(0, MAX_VISIBLE).map(e => (
                  <div
                    key={e.id}
                    className="text-[9px] font-semibold px-1 rounded truncate leading-tight py-0.5"
                    style={{ backgroundColor: e.color.bg, color: e.color.text }}
                    title={e.title}
                  >
                    {e.title}
                  </div>
                ))}
                {dayEvents.length > MAX_VISIBLE && (
                  <div className="text-[9px] text-gray-400 px-1">+{dayEvents.length - MAX_VISIBLE} more</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
