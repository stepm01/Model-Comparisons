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
    <div className="dark min-h-[100dvh] w-full bg-background text-foreground p-4 md:p-6 lg:p-8 font-sans">
      <div className="mx-auto max-w-7xl h-[calc(100dvh-2rem)] md:h-[calc(100dvh-3rem)] lg:h-[calc(100dvh-4rem)] flex flex-col md:grid md:grid-cols-2 gap-4 md:gap-6">
        
        {/* Left Column */}
        <div className="flex flex-col gap-4 md:gap-6 h-full">
          <div className="h-[40%] min-h-[250px]">
            <TimeWidget />
          </div>
          <div className="flex-1 min-h-[300px]">
            <TasksWidget />
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-4 md:gap-6 h-full">
          <div className="h-[50%] min-h-[300px]">
            <CalendarWidget />
          </div>
          <div className="flex-1 min-h-[300px]">
            <ContentTrackingWidget />
          </div>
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
