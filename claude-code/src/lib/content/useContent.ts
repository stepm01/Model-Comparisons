import { useEffect, useState } from 'react'
import type { ContentStatus, ContentTab, Post } from './types'
import { mockWatchlist, mockKol } from './mock'
import { fetchAccountsFeed, fetchUserTimeline } from './x'

/** Same flag the Calendar uses: default to fixtures unless explicitly "false". */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

/** Single account tracked by the Watchlist tab. */
const WATCHLIST_USER =
  (import.meta.env.VITE_X_WATCHLIST_USER as string) || 'SpaceX'

/** Accounts aggregated by the KOL tab. */
const KOL_USERS = (
  (import.meta.env.VITE_X_KOL_USERS as string) ||
  'elonmusk,naval,paulg,VitalikButerin'
)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

type ContentState = {
  posts: Post[]
  status: ContentStatus
  error: string | null
}

/**
 * Loads posts for a tab. In mock mode returns bundled fixtures immediately.
 * In real mode calls the X proxy; if the proxy has no token configured (501)
 * it degrades to the "not-configured" state instead of erroring.
 */
export function useContent(tab: ContentTab): ContentState {
  const [state, setState] = useState<ContentState>({
    posts: USE_MOCK ? (tab === 'watchlist' ? mockWatchlist : mockKol) : [],
    status: USE_MOCK ? 'ready' : 'loading',
    error: null,
  })

  useEffect(() => {
    if (USE_MOCK) {
      setState({
        posts: tab === 'watchlist' ? mockWatchlist : mockKol,
        status: 'ready',
        error: null,
      })
      return
    }

    let cancelled = false
    setState((s) => ({ ...s, status: 'loading', error: null }))

    const load =
      tab === 'watchlist'
        ? fetchUserTimeline(WATCHLIST_USER)
        : fetchAccountsFeed(KOL_USERS)

    load
      .then((posts) => {
        if (cancelled) return
        setState({ posts, status: 'ready', error: null })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const msg = err instanceof Error ? err.message : String(err)
        // A 501 from the proxy means no token — treat as "not configured".
        const notConfigured = /501/.test(msg)
        setState({
          posts: [],
          status: notConfigured ? 'not-configured' : 'error',
          error: notConfigured ? null : msg,
        })
      })

    return () => {
      cancelled = true
    }
  }, [tab])

  return state
}
