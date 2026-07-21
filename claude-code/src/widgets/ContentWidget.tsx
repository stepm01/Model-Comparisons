import { useState } from 'react'
import { Card, CardHeader } from '../components/Card'
import type { ContentTab } from '../lib/content/types'
import { useContent, USE_MOCK } from '../lib/content/useContent'
import { PostCard } from './content/PostCard'

const TABS: { id: ContentTab; label: string }[] = [
  { id: 'watchlist', label: 'Watchlist' },
  { id: 'kol', label: 'KOL' },
]

function TabButton({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`relative px-1 pb-2 text-[13px] font-medium transition-colors ${
        active ? 'text-[#1c1c1c]' : 'text-[#9a978f] hover:text-[#6b6960]'
      }`}
    >
      {label}
      {active && (
        <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-[#5b7a63]" />
      )}
    </button>
  )
}

/** Centered message for empty / not-configured / error states. */
function StateMessage({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="px-5 py-10 text-center">
      <p className="text-[14px] font-medium text-[#6b6960]">{title}</p>
      {detail && <p className="mt-1 text-[12px] text-[#9a978f]">{detail}</p>}
    </div>
  )
}

export function ContentWidget() {
  const [tab, setTab] = useState<ContentTab>('watchlist')
  const { posts, status, error } = useContent(tab)

  return (
    <Card variant="outlined" className="overflow-hidden">
      <CardHeader label="Content Tracking">
        {USE_MOCK && (
          <span className="rounded-md bg-[#f3f1ea] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#9a978f]">
            Sample
          </span>
        )}
      </CardHeader>

      {/* Tabs */}
      <div className="flex items-center gap-5 border-b border-[#eeece6] px-5">
        {TABS.map((t) => (
          <TabButton
            key={t.id}
            active={tab === t.id}
            label={t.label}
            onClick={() => setTab(t.id)}
          />
        ))}
      </div>

      {/* Feed */}
      <div className="max-h-[520px] divide-y divide-[#f1efe9] overflow-y-auto">
        {status === 'loading' && (
          <StateMessage title="Loading posts…" />
        )}
        {status === 'not-configured' && (
          <StateMessage
            title="X account not connected"
            detail="Set X_BEARER_TOKEN on the proxy to pull live posts."
          />
        )}
        {status === 'error' && (
          <StateMessage title="Couldn't load posts" detail={error ?? undefined} />
        )}
        {status === 'ready' && posts.length === 0 && (
          <StateMessage title="No posts yet" />
        )}
        {status === 'ready' &&
          posts.map((post) => <PostCard key={post.id} post={post} />)}
      </div>
    </Card>
  )
}
