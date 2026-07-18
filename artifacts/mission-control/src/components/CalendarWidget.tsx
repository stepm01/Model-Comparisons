import { Calendar as CalendarIcon } from 'lucide-react';

export function CalendarWidget() {
  return (
    <div className="h-full w-full bg-card border border-card-border rounded-xl flex flex-col overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-4 py-3 border-b border-card-border flex items-center justify-between bg-card/50">
        <div className="flex items-center gap-2 text-muted-foreground text-sm font-semibold tracking-wider">
          <CalendarIcon className="w-4 h-4 text-primary" />
          <span>CALENDAR</span>
        </div>
        <div className="flex items-center gap-1 bg-secondary rounded p-0.5 border border-border">
          <button className="px-2 py-0.5 text-xs font-bold rounded bg-card text-foreground shadow-sm">
            Wk
          </button>
          <button className="px-2 py-0.5 text-xs font-bold rounded text-muted-foreground hover:text-foreground transition-colors">
            Mo
          </button>
        </div>
      </div>
      
      {/* Sub-header Date Range */}
      <div className="px-4 py-2 border-b border-card-border bg-card/20 text-xs text-muted-foreground font-medium uppercase tracking-wider">
        Current Week
      </div>
      
      {/* Body */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-card/30">
        <div className="text-muted-foreground/30 text-sm font-medium tracking-wide uppercase">
          Coming soon
        </div>
      </div>
    </div>
  );
}
