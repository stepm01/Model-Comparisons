import type { ReactNode } from 'react'

// Matches URLs, @mentions, and #hashtags as whole tokens.
const TOKEN = /(https?:\/\/[^\s]+|@\w{1,15}|#\w+)/g

function isUrl(t: string) {
  return /^https?:\/\//.test(t)
}

/** Turn post body text into React nodes with linkified entities. */
export function linkify(text: string): ReactNode[] {
  const parts = text.split(TOKEN)
  return parts.map((part, i) => {
    if (!part) return null
    if (isUrl(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#1d7ec4] hover:underline"
        >
          {part}
        </a>
      )
    }
    if (part.startsWith('@')) {
      return (
        <a
          key={i}
          href={`https://x.com/${part.slice(1)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#1d7ec4] hover:underline"
        >
          {part}
        </a>
      )
    }
    if (part.startsWith('#')) {
      return (
        <span key={i} className="text-[#1d7ec4]">
          {part}
        </span>
      )
    }
    return <span key={i}>{part}</span>
  })
}
