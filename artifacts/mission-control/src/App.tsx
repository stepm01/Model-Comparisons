import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { TimeWidget } from './components/TimeWidget';
import { TasksWidget } from './components/TasksWidget';
import { CalendarWidget } from './components/CalendarWidget';
import { ContentTrackingWidget } from './components/ContentTrackingWidget';

const queryClient = new QueryClient();

function MissionControl() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Page header */}
      <div className="px-8 pt-8 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Mission control</h1>
        <p className="text-sm text-gray-500 mt-0.5">Your widgets, in one place.</p>
      </div>

      {/* Two-column grid */}
      <div className="px-8 pb-8 grid grid-cols-[420px_1fr] gap-5 h-[calc(100vh-100px)]">
        {/* Left column */}
        <div className="flex flex-col gap-5 h-full">
          <TimeWidget />
          <TasksWidget />
        </div>
        {/* Right column */}
        <div className="flex flex-col gap-5 h-full min-w-0">
          <CalendarWidget />
          <ContentTrackingWidget />
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <MissionControl />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
