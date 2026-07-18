import { X, Check } from 'lucide-react';

export function ContentTrackingWidget() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden flex-1 shrink-0 h-full min-h-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <div className="text-gray-400 text-xs font-bold tracking-widest uppercase">
          CONTENT TRACKING
        </div>
      </div>
      
      {/* Tabs */}
      <div className="flex border-b border-gray-100 shrink-0">
        <button className="px-5 py-3 text-xs font-bold text-gray-900 border-b-2 border-gray-900 bg-gray-50/50 uppercase tracking-wider">
          Watchlist
        </button>
        <button className="px-5 py-3 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors uppercase tracking-wider">
          KOL
        </button>
      </div>
      
      {/* Body */}
      <div className="flex-1 overflow-y-auto bg-gray-50/30 p-4">
        {/* Post Card */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm relative">
          <button className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
          
          <div className="flex gap-3">
            {/* Avatar Placeholder */}
            <div className="w-10 h-10 shrink-0 bg-gray-900 rounded flex items-center justify-center text-white font-bold text-lg">
              S
            </div>
            
            <div className="flex-1 min-w-0 pr-6">
              {/* Author info */}
              <div className="flex items-center gap-1 mb-1">
                <span className="font-bold text-gray-900 text-sm">SpaceX</span>
                <div className="w-3.5 h-3.5 rounded-full bg-blue-500 flex items-center justify-center text-white p-[1px]">
                  <Check className="w-full h-full" strokeWidth={4} />
                </div>
                <span className="text-gray-500 text-sm ml-1">@SpaceX · 1d</span>
              </div>
              
              {/* Content */}
              <p className="text-sm text-gray-900 leading-snug mb-3">
                Falcon 9 launches the <span className="text-blue-500 hover:underline cursor-pointer">@SemperCitiusSDA</span>'s third Tranche 1 data transport mission to low-Earth orbit <span className="text-blue-500 hover:underline cursor-pointer">https://t.co/NB5UBuTVY</span>
              </p>
              
              {/* Media layout: two side-by-side images */}
              <div className="flex gap-2">
                <div className="flex-1 h-[120px] rounded-md bg-gradient-to-br from-blue-900 to-blue-600 border border-black/5" />
                <div className="flex-1 h-[120px] rounded-md bg-gradient-to-br from-orange-600 to-red-800 border border-black/5" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
