import type { Media, Post } from '../../lib/content/types'
import { relativeTime } from '../../lib/content/relativeTime'
import { linkify } from '../../lib/content/linkify'

/** Small blue "verified" checkmark, mirroring X's badge. */
function VerifiedBadge() {
  return (
    <svg viewBox="0 0 22 22" aria-label="Verified" className="h-[15px] w-[15px]">
      <path
        fill="#1d9bf0"
        d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.291.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.5-4.5 1.294 1.295-5.5 5.5z"
      />
    </svg>
  )
}

/** X logo, shown top-right of each post. */
function XLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-[15px] w-[15px] fill-[#b8b5ad]">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

/** Avatar: real image when present, otherwise a colored initial disc. */
function Avatar({ post }: { post: Post }) {
  const { author } = post
  if (author.avatarUrl) {
    return (
      <img
        src={author.avatarUrl}
        alt={author.name}
        className="h-9 w-9 shrink-0 rounded-full object-cover"
      />
    )
  }
  return (
    <div
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold text-white"
      style={{ backgroundColor: author.avatarColor }}
    >
      {author.avatarInitial}
    </div>
  )
}

function MediaGrid({ media }: { media: Media[] }) {
  if (media.length === 0) return null
  const cols = media.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
  return (
    <div className={`mt-2 grid gap-1.5 ${cols} overflow-hidden rounded-xl`}>
      {media.map((m) => (
        <div
          key={m.id}
          className="relative aspect-[16/10] w-full"
          style={
            m.url
              ? undefined
              : { backgroundImage: `linear-gradient(135deg, ${m.from}, ${m.to})` }
          }
        >
          {m.url ? (
            <img
              src={m.url}
              alt={m.alt ?? ''}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
        </div>
      ))}
    </div>
  )
}

export function PostCard({ post }: { post: Post }) {
  const { author } = post
  return (
    <article className="flex gap-3 px-5 py-3.5 transition-colors hover:bg-[#faf9f5]">
      <Avatar post={post} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1 text-[14px]">
          <span className="truncate font-semibold text-[#1c1c1c]">
            {author.name}
          </span>
          {author.verified && <VerifiedBadge />}
          <span className="truncate text-[#9a978f]">@{author.handle}</span>
          <span className="text-[#c4c1b8]">·</span>
          <span className="shrink-0 text-[#9a978f]">
            {relativeTime(post.createdAt)}
          </span>
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto shrink-0"
            aria-label="Open on X"
          >
            <XLogo />
          </a>
        </div>

        <p className="mt-0.5 whitespace-pre-wrap break-words text-[14px] leading-normal text-[#33322e]">
          {linkify(post.body)}
        </p>

        <MediaGrid media={post.media} />
      </div>
    </article>
  )
}
