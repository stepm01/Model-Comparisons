import { useEffect, useState } from 'react'
import { Card, CardHeader } from '../components/Card'

type Hour = '24h' | '12h'

function useNow(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

export function TimeWidget() {
  const now = useNow()
  const [mode, setMode] = useState<Hour>('24h')

  const h24 = now.getHours()
  const hours =
    mode === '24h'
      ? String(h24).padStart(2, '0')
      : String(((h24 + 11) % 12) + 1)
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const meridiem = h24 < 12 ? 'AM' : 'PM'

  const date = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(now)

  return (
    <Card variant="filled">
      <CardHeader label="Time">
        <button
          onClick={() => setMode((m) => (m === '24h' ? '12h' : '24h'))}
          className="text-[13px] font-medium text-[#9a978f] transition-colors hover:text-[#1c1c1c]"
        >
          {mode}
        </button>
      </CardHeader>

      <div className="flex flex-1 flex-col items-center justify-center pb-8 pt-2">
        <div className="flex items-baseline font-bold tabular-nums tracking-tight text-[#1c1c1c]">
          <span className="text-6xl sm:text-7xl">{hours}</span>
          <span className="mx-2 text-6xl sm:text-7xl text-[#1c1c1c]">:</span>
          <span className="text-6xl sm:text-7xl">{minutes}</span>
          {mode === '12h' && (
            <span className="ml-3 text-xl font-semibold text-[#9a978f]">
              {meridiem}
            </span>
          )}
        </div>
        <div className="mt-3 text-[15px] text-[#8c8a85]">{date}</div>
      </div>
    </Card>
  )
}
