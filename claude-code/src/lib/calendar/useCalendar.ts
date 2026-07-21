import { useCallback, useEffect, useState } from 'react'
import type { CalendarEvent, CalendarStatus } from './types'
import { mockEvents } from './mock'
import { connect, fetchEvents, isConnected } from './google'

/** Default to fixtures unless explicitly disabled, so the app never breaks. */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

type UseCalendar = {
  events: CalendarEvent[]
  status: CalendarStatus
  error: string | null
  /** Real mode only: trigger the OAuth consent popup. */
  connectCalendar: () => void
}

/**
 * Returns events overlapping [rangeStart, rangeEnd). In mock mode this is
 * synchronous fixtures; in real mode it fetches from Google once connected.
 */
export function useCalendar(rangeStart: Date, rangeEnd: Date): UseCalendar {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [status, setStatus] = useState<CalendarStatus>('loading')
  const [error, setError] = useState<string | null>(null)

  const startMs = rangeStart.getTime()
  const endMs = rangeEnd.getTime()

  const load = useCallback(() => {
    if (USE_MOCK) {
      const all = mockEvents()
      setEvents(
        all.filter((e) => e.end.getTime() > startMs && e.start.getTime() < endMs),
      )
      setStatus('ready')
      return
    }
    if (!isConnected()) {
      setStatus('needs-auth')
      return
    }
    setStatus('loading')
    fetchEvents(new Date(startMs), new Date(endMs))
      .then((evts) => {
        setEvents(evts)
        setStatus('ready')
        setError(null)
      })
      .catch((err: Error) => {
        setError(err.message)
        setStatus('error')
      })
  }, [startMs, endMs])

  useEffect(() => {
    load()
  }, [load])

  const connectCalendar = useCallback(() => {
    setStatus('loading')
    connect(true)
      .then(() => load())
      .catch((err: Error) => {
        setError(err.message)
        setStatus('error')
      })
  }, [load])

  return { events, status, error, connectCalendar }
}
