import type { Post } from './types'

/** ISO string for `mins` ago. */
function ago(mins: number): string {
  return new Date(Date.now() - mins * 60_000).toISOString()
}

const spacex = {
  name: 'SpaceX',
  handle: 'SpaceX',
  verified: true,
  avatarColor: '#111827',
  avatarInitial: 'S',
}

/** Watchlist = a single tracked account's recent posts. */
export const mockWatchlist: Post[] = [
  {
    id: 'wl-1',
    author: spacex,
    createdAt: ago(60 * 24), // 1d
    body: "Falcon 9 launches the @SemperCitiusSDA's third Tranche 1 data transport mission to low-Earth orbit https://t.co/nNBSUBu1VY",
    url: 'https://x.com/SpaceX/status/1',
    media: [
      { id: 'm1', kind: 'image', from: '#1e3a5f', to: '#0b1220', alt: 'Falcon 9 liftoff' },
      { id: 'm2', kind: 'image', from: '#7c2d12', to: '#f59e0b', alt: 'Engine plume' },
    ],
  },
  {
    id: 'wl-2',
    author: spacex,
    createdAt: ago(60 * 9), // 9h
    body: 'Dragon has splashed down off the coast of Florida, completing its mission to the @Space_Station 🌊',
    url: 'https://x.com/SpaceX/status/2',
    media: [
      { id: 'm3', kind: 'image', from: '#0e7490', to: '#155e75', alt: 'Dragon splashdown' },
    ],
  },
  {
    id: 'wl-3',
    author: spacex,
    createdAt: ago(45), // 45m
    body: 'Static fire test of Starship complete ahead of the next integrated flight test. More info at https://t.co/starshipupdate',
    url: 'https://x.com/SpaceX/status/3',
    media: [],
  },
]

/** KOL = posts from a configured set of accounts, newest first. */
export const mockKol: Post[] = [
  {
    id: 'kol-1',
    author: {
      name: 'Elon Musk',
      handle: 'elonmusk',
      verified: true,
      avatarColor: '#1f2937',
      avatarInitial: 'E',
    },
    createdAt: ago(18),
    body: 'Exciting things ahead for #Starship and @xAI. The future is going to be wild.',
    url: 'https://x.com/elonmusk/status/1',
    media: [],
  },
  {
    id: 'kol-2',
    author: {
      name: 'Naval',
      handle: 'naval',
      verified: true,
      avatarColor: '#4c1d95',
      avatarInitial: 'N',
    },
    createdAt: ago(90),
    body: 'Play long-term games with long-term people. Read more: https://t.co/navalalmanack',
    url: 'https://x.com/naval/status/1',
    media: [],
  },
  {
    id: 'kol-3',
    author: {
      name: 'Paul Graham',
      handle: 'paulg',
      verified: true,
      avatarColor: '#9a3412',
      avatarInitial: 'P',
    },
    createdAt: ago(60 * 5),
    body: 'The most successful founders I know are relentlessly resourceful. @ycombinator',
    url: 'https://x.com/paulg/status/1',
    media: [
      { id: 'km1', kind: 'image', from: '#334155', to: '#0f172a', alt: 'Essay screenshot' },
    ],
  },
  {
    id: 'kol-4',
    author: {
      name: 'Vitalik Buterin',
      handle: 'VitalikButerin',
      verified: true,
      avatarColor: '#3730a3',
      avatarInitial: 'V',
    },
    createdAt: ago(60 * 20),
    body: 'New post on scaling and decentralization tradeoffs. #ethereum https://t.co/vitalikblog',
    url: 'https://x.com/VitalikButerin/status/1',
    media: [],
  },
]
