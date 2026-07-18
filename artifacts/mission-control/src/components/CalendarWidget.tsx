import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const mockEvents = [
  { id: 1, title: "Bay Builders Meetup", time: "9:30 AM", endTime: "10:30 AM", day: 1, color: "bg-teal-100 border-teal-200 text-teal-800", short: "Bay Builder..." },
  { id: 2, title: "Stepan assignment", time: "9:00 AM", endTime: "9:30 AM", day: 3, color: "bg-blue-100 border-blue-200 text-blue-800", short: "Stepan assi..." },
  { id: 3, title: "algoverse intro", time: "7:00 PM", endTime: "8:00 PM", day: 5, color: "bg-slate-700 border-slate-800 text-white", short: "algoverse i..." },
  { id: 4, title: "algoverse intro", time: "7:00 PM", endTime: "8:00 PM", day: 0, color: "bg-slate-700 border-slate-800 text-white", short: "algoverse i..." },
];

const hours = Array.from({ length: 14 }, (_, i) => i + 9); // 9 to 22 (9AM to 10PM)
const days = [
  { name: 'Sun', date: 13 },
  { name: 'Mon', date: 14 },
  { name: 'Tue', date: 15 },
  { name: 'Wed', date: 16 },
  { name: 'Thu', date: 17 },
  { name: 'Fri', date: 18 },
  { name: 'Sat', date: 19 },
];

export function CalendarWidget() {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      // Scroll to 2 PM (14:00), which is index 5 (9AM is 0). Each hour is 60px height.
      scrollRef.current.scrollTop = 5 * 60;
    }
  }, []);

  const formatHour = (h: number) => {
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 || 12;
    return `${hour} ${ampm}`;
  };

  const getEventStyle = (event: typeof mockEvents[0]) => {
    const parseTime = (timeStr: string) => {
      const [time, period] = timeStr.split(' ');
      let [h, m] = time.split(':').map(Number);
      if (period === 'PM' && h !== 12) h += 12;
      if (period === 'AM' && h === 12) h = 0;
      return h + (m / 60);
    };
    
    const startHour = parseTime(event.time);
    const endHour = parseTime(event.endTime);
    
    const top = (startHour - 9) * 60;
    const height = (endHour - startHour) * 60;
    
    return {
      top: `${top}px`,
      height: `${height}px`,
    };
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden shrink-0 h-[50%] min-h-[300px]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <div className="text-gray-400 text-xs font-bold tracking-widest uppercase">
          CALENDAR
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-gray-100 rounded-md p-0.5 flex items-center">
            <button className="px-3 py-1 text-xs font-bold text-gray-900 bg-white shadow-sm rounded">Week</button>
            <button className="px-3 py-1 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors">Month</button>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-1 text-gray-400 hover:text-gray-900 transition-colors rounded"><ChevronLeft className="w-4 h-4" /></button>
            <button className="px-2 text-xs font-semibold text-gray-700 hover:text-gray-900 transition-colors">Today</button>
            <button className="p-1 text-gray-400 hover:text-gray-900 transition-colors rounded"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
      
      {/* Subheader */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <h2 className="text-gray-900 font-bold text-sm">Jul 13 – 19, 2026</h2>
        <div className="flex items-center gap-3 text-xs text-gray-500 font-medium">
          <span>7 events</span>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500" /> 5 meetings</div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-green-500" /> 2 calendar</div>
        </div>
      </div>
      
      {/* Grid */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        {/* Days Header */}
        <div className="flex border-b border-gray-100 pr-[14px] shrink-0"> {/* pr-[14px] accounts for native scrollbar approx */}
          <div className="w-16 shrink-0" />
          <div className="flex-1 grid grid-cols-7">
            {days.map((day, i) => (
              <div key={i} className={`py-2 text-center border-l border-gray-100 flex flex-col items-center justify-center`}>
                <span className="text-[10px] font-bold text-gray-400 uppercase">{day.name}</span>
                <span className={`text-sm font-semibold ${day.date === 18 ? 'text-white bg-gray-900 w-6 h-6 rounded-full flex items-center justify-center mt-0.5' : 'text-gray-900 mt-1'}`}>
                  {day.date}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        {/* Scrollable Grid Body */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto relative custom-scrollbar">
          <div className="flex relative" style={{ height: `${hours.length * 60}px` }}>
            {/* Time labels */}
            <div className="w-16 shrink-0 flex flex-col relative z-10 bg-white">
              {hours.map(hour => (
                <div key={hour} className="h-[60px] relative">
                  <span className="absolute -top-2.5 right-2 text-[10px] font-medium text-gray-400">
                    {formatHour(hour)}
                  </span>
                </div>
              ))}
            </div>
            
            {/* Grid lines */}
            <div className="flex-1 absolute inset-0 left-16 flex flex-col">
              {hours.map(hour => (
                <div key={hour} className="h-[60px] border-t border-gray-100 w-full" />
              ))}
            </div>
            
            {/* Day columns */}
            <div className="flex-1 absolute inset-0 left-16 grid grid-cols-7">
              {days.map((_, i) => (
                <div key={i} className="border-l border-gray-100 h-full relative">
                  {/* Events for this day */}
                  {mockEvents.filter(e => e.day === i).map(event => (
                    <div
                      key={event.id}
                      className={`absolute left-1 right-1 rounded border px-1.5 py-1 text-[10px] font-semibold leading-tight overflow-hidden border-opacity-40 ${event.color}`}
                      style={getEventStyle(event)}
                    >
                      {event.short}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
