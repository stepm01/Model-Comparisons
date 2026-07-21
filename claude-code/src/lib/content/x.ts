import type { Author, Media, Post } from './types'

/**
 * Real X (Twitter) client.
 *
 * The X API Bearer token is a SECRET and must never live in the browser
 * bundle, so this client never talks to api.twitter.com directly. Instead it
 * calls a same-origin proxy (see `server/x-proxy.mjs`) that injects the token
 * server-side. The proxy base is configurable so it can point at a deployed
 * function; it defaults to `/api/x` for local `vite`/proxy setups.
 */
const PROXY_BASE = (import.meta.env.VITE_X_PROXY_BASE as string) || '/api/x'

// --- Shapes returned by the proxy (a thin passthrough of X API v2). ---
type XMediaRaw = {
  media_key: string
  type: string
  url?: string
  preview_image_url?: string
  alt_text?: string
}
type XUserRaw = {
  id: string
  name: string
  username: string
  verified?: boolean
  profile_image_url?: string
}
type XTweetRaw = {
  id: string
  text: string
  created_at: string
  author_id: string
  attachments?: { media_keys?: string[] }
}
type XTimelineRaw = {
  data?: XTweetRaw[]
  includes?: { users?: XUserRaw[]; media?: XMediaRaw[] }
}

// Deterministic gradient for a handle so placeholder media stays stable.
function gradientFor(seed: string): { from: string; to: string } {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  const hue = h % 360
  return {
    from: `hsl(${hue} 45% 28%)`,
    to: `hsl(${(hue + 40) % 360} 55% 14%)`,
  }
}

function toAuthor(u: XUserRaw): Author {
  return {
    name: u.name,
    handle: u.username,
    verified: Boolean(u.verified),
    avatarColor: gradientFor(u.username).from,
    avatarInitial: (u.name || u.username || '?').charAt(0).toUpperCase(),
    avatarUrl: u.profile_image_url,
  }
}

function toMedia(m: XMediaRaw): Media {
  const g = gradientFor(m.media_key)
  return {
    id: m.media_key,
    kind: 'image',
    url: m.url ?? m.preview_image_url,
    from: g.from,
    to: g.to,
    alt: m.alt_text,
  }
}

function normalize(raw: XTimelineRaw): Post[] {
  const users = new Map((raw.includes?.users ?? []).map((u) => [u.id, u]))
  const media = new Map((raw.includes?.media ?? []).map((m) => [m.media_key, m]))
  return (raw.data ?? []).map((t) => {
    const u = users.get(t.author_id)
    const author: Author = u
      ? toAuthor(u)
      : {
          name: 'Unknown',
          handle: 'unknown',
          verified: false,
          avatarColor: '#334155',
          avatarInitial: 'U',
        }
    const mediaItems = (t.attachments?.media_keys ?? [])
      .map((k) => media.get(k))
      .filter((m): m is XMediaRaw => Boolean(m))
      .map(toMedia)
    return {
      id: t.id,
      author,
      createdAt: t.created_at,
      body: t.text,
      media: mediaItems,
      url: `https://x.com/${author.handle}/status/${t.id}`,
    }
  })
}

/** Fetch a single account's recent posts (Watchlist). */
export async function fetchUserTimeline(username: string): Promise<Post[]> {
  const url = `${PROXY_BASE}/timeline?username=${encodeURIComponent(username)}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`X proxy error ${res.status}`)
  return normalize((await res.json()) as XTimelineRaw)
}

/** Fetch a merged, newest-first feed across several accounts (KOL). */
export async function fetchAccountsFeed(usernames: string[]): Promise<Post[]> {
  const url = `${PROXY_BASE}/feed?usernames=${encodeURIComponent(
    usernames.join(','),
  )}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`X proxy error ${res.status}`)
  const posts = normalize((await res.json()) as XTimelineRaw)
  return posts.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}
