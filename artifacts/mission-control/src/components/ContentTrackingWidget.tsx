import { useState } from 'react';
import { X, Check, Heart, Repeat2, MessageCircle, ExternalLink } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type Post = {
  id: string;
  author: string;
  handle: string;
  verified: boolean;
  avatarInitial: string;
  avatarColor: string; // tailwind bg class — static, safe for purge
  timestamp: string;
  text: string;
  media?: { type: 'image'; gradient: string }[];
  stats: { likes: number; reposts: number; replies: number };
  url: string;
  tab: 'watchlist' | 'kol';
};

// ─── Fixture data ─────────────────────────────────────────────────────────────

const FIXTURE_POSTS: Post[] = [
  // ── Watchlist ──
  {
    id: 'w1',
    author: 'SpaceX',
    handle: '@SpaceX',
    verified: true,
    avatarInitial: 'S',
    avatarColor: 'bg-gray-900',
    timestamp: '2h',
    text: 'Falcon 9 launches @SemperCitiusSDA\'s third Tranche 1 data transport mission to low-Earth orbit — booster B1081 lands for the 14th time https://spacex.com/launches/dt-3',
    media: [
      { type: 'image', gradient: 'from-slate-800 to-slate-600' },
      { type: 'image', gradient: 'from-orange-700 to-red-900' },
    ],
    stats: { likes: 48200, reposts: 9100, replies: 2300 },
    url: 'https://x.com/SpaceX/status/1',
    tab: 'watchlist',
  },
  {
    id: 'w2',
    author: 'SpaceX',
    handle: '@SpaceX',
    verified: true,
    avatarInitial: 'S',
    avatarColor: 'bg-gray-900',
    timestamp: '6h',
    text: 'Starship Flight 9 static fire complete — all 33 Raptor engines ignited for the full-duration burn. Targeting launch attempt in the coming weeks pending review. https://spacex.com/starship',
    media: [
      { type: 'image', gradient: 'from-sky-900 to-indigo-700' },
    ],
    stats: { likes: 114000, reposts: 21500, replies: 8700 },
    url: 'https://x.com/SpaceX/status/2',
    tab: 'watchlist',
  },
  {
    id: 'w3',
    author: 'SpaceX Starship',
    handle: '@SpaceXStarship',
    verified: true,
    avatarInitial: 'S',
    avatarColor: 'bg-slate-700',
    timestamp: '1d',
    text: 'IFT-9 mission overview — Ship 35 achieved orbital velocity for the first time. Controlled reentry with heat shield intact. Catch attempt by Mechazilla on the next flight. https://spacex.com/starship/ift9',
    media: [
      { type: 'image', gradient: 'from-violet-900 to-purple-700' },
      { type: 'image', gradient: 'from-amber-600 to-orange-800' },
    ],
    stats: { likes: 87300, reposts: 16200, replies: 5400 },
    url: 'https://x.com/SpaceXStarship/status/3',
    tab: 'watchlist',
  },
  {
    id: 'w4',
    author: 'SpaceX',
    handle: '@SpaceX',
    verified: true,
    avatarInitial: 'S',
    avatarColor: 'bg-gray-900',
    timestamp: '2d',
    text: 'Dragon Crew-11 successfully docks with @Space_Station, delivering four astronauts for a six-month science mission. Dragon remains the world\'s only operational crew vehicle. https://spacex.com/crew-11',
    stats: { likes: 62400, reposts: 11800, replies: 3100 },
    url: 'https://x.com/SpaceX/status/4',
    tab: 'watchlist',
  },

  // ── KOL ──
  {
    id: 'k1',
    author: 'Elon Musk',
    handle: '@elonmusk',
    verified: true,
    avatarInitial: 'E',
    avatarColor: 'bg-black',
    timestamp: '3h',
    text: 'Starship will make humanity multiplanetary. Flight 10 targeting Q3. Catch is the hardest part — we\'re building the world\'s largest chopstick mechanism and it actually works.',
    stats: { likes: 312000, reposts: 48700, replies: 29100 },
    url: 'https://x.com/elonmusk/status/5',
    tab: 'kol',
  },
  {
    id: 'k2',
    author: 'Eric Berger',
    handle: '@SciGuySpace',
    verified: true,
    avatarInitial: 'E',
    avatarColor: 'bg-blue-700',
    timestamp: '5h',
    text: 'My deep dive on why @SpaceX\'s Starship is now 18 months ahead of where most engineers expected it to be at this point. The Raptor 3 engine is the real story here. https://arstechnica.com/science/spacex-starship-analysis',
    stats: { likes: 14200, reposts: 3800, replies: 612 },
    url: 'https://x.com/SciGuySpace/status/6',
    tab: 'kol',
  },
  {
    id: 'k3',
    author: 'NASASpaceflight',
    handle: '@NASASpaceflight',
    verified: true,
    avatarInitial: 'N',
    avatarColor: 'bg-blue-900',
    timestamp: '8h',
    text: 'THREAD: Breaking down the IFT-9 aerodynamic data. The flap actuation profile was dramatically different from Flight 8, suggesting SpaceX solved the boundary-layer separation issue that caused the reentry asymmetry. 1/12',
    stats: { likes: 8900, reposts: 2400, replies: 445 },
    url: 'https://x.com/NASASpaceflight/status/7',
    tab: 'kol',
  },
  {
    id: 'k4',
    author: 'Everyday Astronaut',
    handle: '@Erdayastronaut',
    verified: false,
    avatarInitial: 'T',
    avatarColor: 'bg-orange-600',
    timestamp: '1d',
    text: 'Just got back from Boca Chica. The orbital launch mount modifications are substantial — they\'re clearly preparing for full-stack catch. New video going up tomorrow covering everything I saw. @SpaceX @SpaceXStarship',
    media: [
      { type: 'image', gradient: 'from-amber-700 to-orange-900' },
    ],
    stats: { likes: 22100, reposts: 4700, replies: 1830 },
    url: 'https://x.com/Erdayastronaut/status/8',
    tab: 'kol',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return String(n);
}

/** Render post text with @mentions and URLs as clickable links. */
function PostText({ text }: { text: string }) {
  // Split on @mentions or URLs
  const parts = text.split(/(https?:\/\/\S+|@\w+)/g);
  return (
    <p className="text-sm text-gray-900 leading-snug">
      {parts.map((part, i) => {
        if (part.startsWith('http')) {
          const display = part.replace(/^https?:\/\//, '').slice(0, 35) + (part.length > 38 ? '…' : '');
          return (
            <a key={i} href={part} target="_blank" rel="noopener noreferrer"
              className="text-blue-500 hover:underline break-all">
              {display}
            </a>
          );
        }
        if (part.startsWith('@')) {
          return (
            <a key={i} href={`https://x.com/${part.slice(1)}`} target="_blank" rel="noopener noreferrer"
              className="text-blue-500 hover:underline">
              {part}
            </a>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </p>
  );
}

// ─── Post card ────────────────────────────────────────────────────────────────

function PostCard({ post, onDismiss }: { post: Post; onDismiss: () => void }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm relative group/card">
      {/* Dismiss */}
      <button
        onClick={onDismiss}
        className="absolute top-3 right-3 opacity-0 group-hover/card:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1 rounded"
        title="Dismiss"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      <div className="flex gap-3">
        {/* Avatar */}
        <div className={`w-9 h-9 shrink-0 rounded-full ${post.avatarColor} flex items-center justify-center text-white font-bold text-sm`}>
          {post.avatarInitial}
        </div>

        <div className="flex-1 min-w-0 pr-5">
          {/* Author row */}
          <div className="flex items-center gap-1 flex-wrap mb-1">
            <span className="font-bold text-gray-900 text-sm leading-none">{post.author}</span>
            {post.verified && (
              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
                <Check className="w-2 h-2 text-white" strokeWidth={4} />
              </span>
            )}
            <span className="text-gray-500 text-xs">{post.handle} · {post.timestamp}</span>
          </div>

          {/* Text */}
          <div className="mb-2.5">
            <PostText text={post.text} />
          </div>

          {/* Media */}
          {post.media && post.media.length > 0 && (
            <div className={`flex gap-1.5 mb-2.5 ${post.media.length === 1 ? '' : ''}`}>
              {post.media.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-md border border-black/5 bg-gradient-to-br ${m.gradient} ${
                    post.media!.length === 1 ? 'w-full h-32' : 'flex-1 h-28'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Stats + link */}
          <div className="flex items-center gap-4 text-gray-400">
            <span className="flex items-center gap-1 text-[11px] hover:text-rose-500 transition-colors cursor-default">
              <Heart className="w-3.5 h-3.5" />{formatCount(post.stats.likes)}
            </span>
            <span className="flex items-center gap-1 text-[11px] hover:text-teal-500 transition-colors cursor-default">
              <Repeat2 className="w-3.5 h-3.5" />{formatCount(post.stats.reposts)}
            </span>
            <span className="flex items-center gap-1 text-[11px] hover:text-blue-500 transition-colors cursor-default">
              <MessageCircle className="w-3.5 h-3.5" />{formatCount(post.stats.replies)}
            </span>
            <a
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto flex items-center gap-1 text-[11px] hover:text-gray-700 transition-colors"
              title="Open on X"
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main widget ──────────────────────────────────────────────────────────────

type Tab = 'watchlist' | 'kol';

export function ContentTrackingWidget() {
  const [activeTab, setActiveTab] = useState<Tab>('watchlist');
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const dismiss = (id: string) => setDismissed(prev => new Set([...prev, id]));

  const visible = FIXTURE_POSTS.filter(p => p.tab === activeTab && !dismissed.has(p.id));

  const watchlistCount = FIXTURE_POSTS.filter(p => p.tab === 'watchlist' && !dismissed.has(p.id)).length;
  const kolCount = FIXTURE_POSTS.filter(p => p.tab === 'kol' && !dismissed.has(p.id)).length;

  return (
    <div className="bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden flex-1 shrink-0 h-full min-h-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <div className="text-gray-400 text-xs font-bold tracking-widest uppercase">
          CONTENT TRACKING
        </div>
        <span className="text-[10px] text-gray-400 font-medium italic">mock data</span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 shrink-0">
        {(['watchlist', 'kol'] as Tab[]).map(tab => {
          const count = tab === 'watchlist' ? watchlistCount : kolCount;
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${
                isActive
                  ? 'text-gray-900 border-gray-900 bg-gray-50/50'
                  : 'text-gray-500 border-transparent hover:text-gray-900'
              }`}
            >
              {tab === 'watchlist' ? 'Watchlist' : 'KOL'}
              {count > 0 && (
                <span className={`rounded-full text-[9px] px-1.5 py-0.5 font-semibold ${
                  isActive ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-500'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto bg-gray-50/30 p-3 flex flex-col gap-2.5">
        {visible.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
            All caught up ✓
          </div>
        ) : (
          visible.map(post => (
            <PostCard key={post.id} post={post} onDismiss={() => dismiss(post.id)} />
          ))
        )}
      </div>
    </div>
  );
}
