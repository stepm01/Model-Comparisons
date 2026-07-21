import type { CalendarEvent } from './types'
import { addDays, startOfWeek } from './dates'

/**
 * Fixture events mirroring the reference design. Anchored to the week that
 * contains `ref` (defaults to today) so they always render in the current view.
 * 7 events total: 5 with attendees ("meeting"), 2 without ("calendar").
 */
export function mockEvents(ref: Date = new Date()): CalendarEvent[] {
  const wk = startOfWeek(ref) // Sunday 00:00

  const at = (dayOffset: number, h: number, m: number): Date => {
    const d = addDays(wk, dayOffset)
    d.setHours(h, m, 0, 0)
    return d
  }

  return [
    {
      id: 'evt-bay-builders',
      title: 'Bay Builders Demo Day',
      start: at(0, 9, 30), // Mon 9:30 AM
      end: at(0, 12, 30),
      allDay: false,
      category: 'meeting',
      location: 'SF',
    },
    {
      id: 'evt-stepan-sync',
      title: 'Stepan assist sync',
      start: at(3, 14, 0), // Thu 2:00 PM
      end: at(3, 15, 0),
      allDay: false,
      category: 'meeting',
    },
    {
      id: 'evt-algoverse-thu',
      title: 'Algoverse info session',
      start: at(3, 19, 0), // Thu 7:00 PM
      end: at(3, 20, 0),
      allDay: false,
      category: 'meeting',
    },
    {
      id: 'evt-algoverse-sat',
      title: 'Algoverse info session',
      start: at(5, 19, 0), // Sat 7:00 PM
      end: at(5, 20, 0),
      allDay: false,
      category: 'meeting',
    },
    {
      id: 'evt-standup',
      title: 'Team standup',
      start: at(1, 10, 0), // Tue 10:00 AM
      end: at(1, 10, 30),
      allDay: false,
      category: 'meeting',
    },
    {
      id: 'evt-gym',
      title: 'Gym',
      start: at(2, 7, 0), // Wed 7:00 AM
      end: at(2, 8, 0),
      allDay: false,
      category: 'calendar',
    },
    {
      id: 'evt-focus',
      title: 'Focus block',
      start: at(4, 13, 0), // Fri 1:00 PM
      end: at(4, 15, 0),
      allDay: false,
      category: 'calendar',
    },
  ]
}
