export type TaskStatus = 'todo' | 'done'

export type Task = {
  id: string
  title: string
  description?: string
  /** ISO date string 'YYYY-MM-DD', or undefined if no due date. */
  dueDate?: string
  status: TaskStatus
  createdAt: number
}

export const STORAGE_KEY = 'mc.tasks'

/** Seed shown on first load (empty localStorage), mirroring the reference. */
export const seedTasks: Task[] = [
  {
    id: 'seed-notes',
    title: 'Make notes for the Kylon App',
    description: 'Write the specific things noticed during the deployment',
    dueDate: '2026-07-30',
    status: 'todo',
    createdAt: 1,
  },
  {
    id: 'seed-wire',
    title: 'Wire up TODO widget to Mission Control dashboard',
    description: 'First widget to ship — no external dependencies.',
    dueDate: '2026-07-31',
    status: 'todo',
    createdAt: 2,
  },
  {
    id: 'seed-social',
    title: 'Decide social networks for the feed widget',
    description: 'Blocks the Social Feed widget build.',
    status: 'todo',
    createdAt: 3,
  },
]

/** "Jul 30" from an ISO date string. */
export function formatDue(dueDate: string): string {
  const [y, m, d] = dueDate.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(dt)
}
