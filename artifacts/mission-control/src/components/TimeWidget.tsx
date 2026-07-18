import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export function TimeWidget() {
  const [time, setTime] = useState(new Date());
  const [use24h, setUse24h] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = time.toLocaleTimeString('en-US', {
    hour12: !use24h,
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });

  const dateString = time.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="h-full w-full bg-card border border-card-border rounded-xl flex flex-col overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-4 py-3 border-b border-card-border flex items-center justify-between bg-card/50">
        <div className="flex items-center gap-2 text-muted-foreground text-sm font-semibold tracking-wider">
          <Clock className="w-4 h-4 text-primary" />
          <span>TIME</span>
        </div>
        <button
          onClick={() => setUse24h(!use24h)}
          className="px-2 py-1 text-xs font-bold rounded bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors border border-border"
        >
          {use24h ? '24H' : '12H'}
        </button>
      </div>
      
      {/* Body */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-card/30">
        <div className="text-5xl md:text-6xl lg:text-7xl font-mono font-bold text-primary tracking-tight tabular-nums drop-shadow-[0_0_15px_rgba(0,240,255,0.2)]">
          {timeString}
        </div>
        <div className="mt-4 text-sm md:text-base text-muted-foreground font-medium uppercase tracking-widest">
          {dateString}
        </div>
      </div>
    </div>
  );
}
