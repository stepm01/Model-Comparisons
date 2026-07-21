import type { CalendarEvent, EventCategory } from './types'

// --- Minimal GIS typings (we only use the token client). ---
type TokenResponse = { access_token?: string; error?: string }
type TokenClient = {
  callback: (resp: TokenResponse) => void
  requestAccessToken: (opts?: { prompt?: string }) => void
}
declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string
            scope: string
            callback: (resp: TokenResponse) => void
          }) => TokenClient
        }
      }
    }
  }
}

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string
const SCOPE = 'https://www.googleapis.com/auth/calendar.readonly'
const GIS_SRC = 'https://accounts.google.com/gsi/client'

let scriptPromise: Promise<void> | null = null
let tokenClient: TokenClient | null = null
let accessToken: string | null = null

/** Load the Google Identity Services script once. */
function loadGis(): Promise<void> {
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) return resolve()
    const s = document.createElement('script')
    s.src = GIS_SRC
    s.async = true
    s.defer = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('Failed to load Google Identity Services'))
    document.head.appendChild(s)
  })
  return scriptPromise
}

async function ensureTokenClient(): Promise<TokenClient> {
  if (tokenClient) return tokenClient
  if (!CLIENT_ID) throw new Error('VITE_GOOGLE_CLIENT_ID is not set')
  await loadGis()
  tokenClient = window.google!.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPE,
    callback: () => {}, // set per-request below
  })
  return tokenClient
}

/**
 * Prompt the user to connect their Google Calendar. `interactive` shows the
 * consent popup; pass false for silent refresh of an existing grant.
 */
export function connect(interactive = true): Promise<void> {
  return new Promise(async (resolve, reject) => {
    try {
      const client = await ensureTokenClient()
      client.callback = (resp) => {
        if (resp.error || !resp.access_token) {
          return reject(new Error(resp.error ?? 'No access token returned'))
        }
        accessToken = resp.access_token
        resolve()
      }
      client.requestAccessToken({ prompt: interactive ? 'consent' : '' })
    } catch (err) {
      reject(err)
    }
  })
}

export function isConnected(): boolean {
  return accessToken !== null
}

type GoogleApiEvent = {
  id: string
  summary?: string
  location?: string
  attendees?: unknown[]
  start: { dateTime?: string; date?: string }
  end: { dateTime?: string; date?: string }
}

function mapEvent(e: GoogleApiEvent): CalendarEvent {
  const allDay = !e.start.dateTime
  const start = new Date(e.start.dateTime ?? `${e.start.date}T00:00:00`)
  const end = new Date(e.end.dateTime ?? `${e.end.date}T00:00:00`)
  const category: EventCategory =
    (e.attendees?.length ?? 0) > 0 ? 'meeting' : 'calendar'
  return {
    id: e.id,
    title: e.summary ?? '(no title)',
    start,
    end,
    allDay,
    category,
    location: e.location,
  }
}

/** Fetch events in [timeMin, timeMax) from the user's primary calendar. */
export async function fetchEvents(
  timeMin: Date,
  timeMax: Date,
): Promise<CalendarEvent[]> {
  if (!accessToken) await connect(false)
  const url = new URL(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
  )
  url.searchParams.set('timeMin', timeMin.toISOString())
  url.searchParams.set('timeMax', timeMax.toISOString())
  url.searchParams.set('singleEvents', 'true')
  url.searchParams.set('orderBy', 'startTime')
  url.searchParams.set('maxResults', '250')

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (res.status === 401) {
    accessToken = null
    throw new Error('Google token expired — reconnect required')
  }
  if (!res.ok) throw new Error(`Calendar API error ${res.status}`)
  const data = (await res.json()) as { items?: GoogleApiEvent[] }
  return (data.items ?? []).map(mapEvent)
}
