import { useState, useEffect } from 'react';

export function TimeWidget() {
  const [time, setTime] = useState(new Date());
  const [use24h, setUse24h] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  
  const displayHours = use24h ? hours.toString().padStart(2, '0') : (hours % 12 || 12).toString();
  const displayMinutes = minutes.toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';

  const dateString = time.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden shrink-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="text-gray-400 text-xs font-bold tracking-widest uppercase">
          TIME
        </div>
        <button
          onClick={() => setUse24h(!use24h)}
          className="text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
        >
          {use24h ? '24h' : '12h'}
        </button>
      </div>
      
      {/* Body */}
      <div className="flex flex-col items-center justify-center py-8">
        <div className="text-[76px] font-bold text-gray-900 tracking-tight leading-none flex items-baseline">
          {displayHours}:{displayMinutes}
          {!use24h && <span className="text-2xl ml-2 text-gray-500 font-semibold">{ampm}</span>}
        </div>
        <div className="mt-2 text-sm text-gray-500 font-medium">
          {dateString}
        </div>
      </div>
    </div>
  );
}
