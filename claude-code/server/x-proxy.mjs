// Minimal X (Twitter) API proxy — Node built-in http only, no framework.
//
// Why this exists: the X API Bearer token is a SECRET. It must never be shipped
// to the browser, so the frontend calls this same-origin proxy and the proxy
// attaches the token server-side. Run it alongside `vite` in dev (the Vite
// dev server forwards `/api/x/*` here — see vite.config.ts).
//
//   X_BEARER_TOKEN=xxxx node server/x-proxy.mjs
//
// Endpoints:
//   GET /api/x/timeline?username=SpaceX
//   GET /api/x/feed?usernames=elonmusk,naval,paulg
//
// Without X_BEARER_TOKEN set, every request returns 501 so the client can
// degrade gracefully to its "not-configured" state.

import { createServer } from 'node:http'

const PORT = Number(process.env.X_PROXY_PORT ?? 8787)
const TOKEN = process.env.X_BEARER_TOKEN ?? ''
const API = 'https://api.twitter.com/2'

const TWEET_FIELDS = 'created_at,attachments,author_id'
const USER_FIELDS = 'verified,profile_image_url'
const MEDIA_FIELDS = 'url,preview_image_url,alt_text'
const EXPANSIONS = 'author_id,attachments.media_keys'

function json(res, status, body) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json',
    'content-length': Buffer.byteLength(payload),
  })
  res.end(payload)
}

async function xget(path, params) {
  const url = new URL(`${API}${path}`)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  })
  if (!res.ok) {
    const text = await res.text()
    throw Object.assign(new Error(`X API ${res.status}`), {
      status: res.status,
      body: text,
    })
  }
  return res.json()
}

// Resolve @handle -> numeric id (required by the timeline endpoint).
async function userId(username) {
  const data = await xget(`/users/by/username/${username}`, {})
  return data?.data?.id
}

async function timeline(username) {
  const id = await userId(username)
  return xget(`/users/${id}/tweets`, {
    max_results: '10',
    'tweet.fields': TWEET_FIELDS,
    'user.fields': USER_FIELDS,
    'media.fields': MEDIA_FIELDS,
    expansions: EXPANSIONS,
  })
}

// Merge several users' recent tweets into one includes-bearing payload.
async function feed(usernames) {
  const merged = { data: [], includes: { users: [], media: [] } }
  const seenUsers = new Set()
  const seenMedia = new Set()
  for (const u of usernames) {
    try {
      const t = await timeline(u.trim())
      for (const tw of t.data ?? []) merged.data.push(tw)
      for (const usr of t.includes?.users ?? []) {
        if (!seenUsers.has(usr.id)) {
          seenUsers.add(usr.id)
          merged.includes.users.push(usr)
        }
      }
      for (const m of t.includes?.media ?? []) {
        if (!seenMedia.has(m.media_key)) {
          seenMedia.add(m.media_key)
          merged.includes.media.push(m)
        }
      }
    } catch {
      // Skip a failing account rather than failing the whole feed.
    }
  }
  return merged
}

const server = createServer(async (req, res) => {
  const { pathname, searchParams } = new URL(req.url, 'http://localhost')
  res.setHeader('access-control-allow-origin', '*')

  if (!TOKEN) {
    return json(res, 501, { error: 'X_BEARER_TOKEN not configured' })
  }

  try {
    if (pathname === '/api/x/timeline') {
      const username = searchParams.get('username')
      if (!username) return json(res, 400, { error: 'username required' })
      return json(res, 200, await timeline(username))
    }
    if (pathname === '/api/x/feed') {
      const usernames = (searchParams.get('usernames') ?? '')
        .split(',')
        .filter(Boolean)
      if (!usernames.length) return json(res, 400, { error: 'usernames required' })
      return json(res, 200, await feed(usernames))
    }
    return json(res, 404, { error: 'not found' })
  } catch (err) {
    return json(res, err.status ?? 500, { error: String(err.message ?? err) })
  }
})

server.listen(PORT, () => {
  console.log(`[x-proxy] listening on http://localhost:${PORT}`)
})
