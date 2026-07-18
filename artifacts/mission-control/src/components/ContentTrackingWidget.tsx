import { Activity } from 'lucide-react';

export function ContentTrackingWidget() {
  return (
    <div className="h-full w-full bg-card border border-card-border rounded-xl flex flex-col overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-4 py-3 border-b border-card-border flex items-center justify-between bg-card/50">
        <div className="flex items-center gap-2 text-muted-foreground text-sm font-semibold tracking-wider">
          <Activity className="w-4 h-4 text-primary" />
          <span>CONTENT TRACKING</span>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="flex border-b border-card-border">
        <button className="flex-1 px-4 py-2 text-xs font-bold text-primary border-b-2 border-primary bg-primary/5 transition-colors uppercase tracking-wider">
          Watchlist
        </button>
        <button className="flex-1 px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-secondary/20 transition-colors uppercase tracking-wider">
          KOL
        </button>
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
