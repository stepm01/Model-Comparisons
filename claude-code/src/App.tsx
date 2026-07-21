import { TimeWidget } from './widgets/TimeWidget'
import { TasksWidget } from './widgets/TasksWidget'
import { CalendarWidget } from './widgets/CalendarWidget'
import { ContentWidget } from './widgets/ContentWidget'

export default function App() {
  return (
    <div className="min-h-full bg-[#faf9f5] text-[#1c1c1c]">
      <div className="mx-auto max-w-[1200px] px-6 py-8">
        <header className="mb-6">
          <h1 className="text-[26px] font-semibold tracking-tight text-[#1c1c1c]">
            Mission control
          </h1>
          <p className="mt-0.5 text-[15px] text-[#8c8a85]">
            Your widgets, in one place.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(360px,420px)_1fr]">
          {/* Left column */}
          <div className="flex flex-col gap-5">
            <TimeWidget />
            <TasksWidget />
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-5">
            <CalendarWidget />
            <ContentWidget />
          </div>
        </div>
      </div>
    </div>
  )
}
