import { CheckSquare, Plus } from 'lucide-react';

export function TasksWidget() {
  return (
    <div className="h-full w-full bg-card border border-card-border rounded-xl flex flex-col overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-4 py-3 border-b border-card-border flex items-center justify-between bg-card/50">
        <div className="flex items-center gap-2 text-muted-foreground text-sm font-semibold tracking-wider">
          <CheckSquare className="w-4 h-4 text-primary" />
          <span>TASKS</span>
          <span className="ml-2 bg-primary/10 text-primary px-2 py-0.5 rounded-full text-xs font-bold border border-primary/20">
            0
          </span>
        </div>
        <button className="p-1 hover:bg-secondary rounded transition-colors text-muted-foreground hover:text-foreground">
          <Plus className="w-4 h-4" />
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
