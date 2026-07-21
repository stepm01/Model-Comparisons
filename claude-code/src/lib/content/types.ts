export type Author = {
  name: string
  handle: string // without leading '@'
  verified: boolean
  /** Background color for the fallback avatar. */
  avatarColor: string
  /** Single-letter fallback avatar glyph. */
  avatarInitial: string
  /** Optional real avatar image URL (used when available). */
  avatarUrl?: string
}

export type Media = {
  id: string
  kind: 'image'
  /** Optional real image URL; when absent a gradient placeholder is shown. */
  url?: string
  /** Gradient placeholder colors. */
  from: string
  to: string
  alt?: string
}

export type Post = {
  id: string
  author: Author
  /** ISO timestamp. */
  createdAt: string
  body: string
  media: Media[]
  /** Canonical URL to the post. */
  url?: string
}

export type ContentTab = 'watchlist' | 'kol'

export type ContentStatus = 'ready' | 'loading' | 'not-configured' | 'error'
