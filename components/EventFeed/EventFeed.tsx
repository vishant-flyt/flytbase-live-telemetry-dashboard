import React from 'react';
import { DashboardEvent } from '../../types';
import { MapPin } from 'lucide-react';

const EventCard: React.FC<{ event: DashboardEvent }> = ({ event }) => {
  // Calculate relative time roughly
  const now = new Date();
  const diffSeconds = Math.floor((now.getTime() - new Date(event.timestamp).getTime()) / 1000);
  const timeString = diffSeconds < 60 ? `${diffSeconds}s ago` : `${Math.floor(diffSeconds / 60)}m ago`;

  let borderClass = 'border-l-4 border-gray-500';
  let bgClass = 'bg-[#141B2D]';
  let iconAnimation = '';

  if (event.type === 'mission_complete') borderClass = 'border-l-4 border-[#00D4FF]';
  if (event.type === 'drone_online') borderClass = 'border-l-4 border-purple-500';
  if (event.type === 'drone_crash') {
    borderClass = 'border-l-4 border-red-500';
    bgClass = 'bg-red-950/50';
    iconAnimation = 'animate-ping';
  }
  if (event.type === 'milestone') borderClass = 'border-l-4 border-yellow-500';

  return (
    <div className={`flex items-start p-4 ${bgClass} mb-3 rounded-r-lg shadow-lg animate-in slide-in-from-right fade-in duration-500 ${borderClass}`}>
      <div className={`text-2xl mr-3 ${iconAnimation}`}>{event.icon}</div>
      <div className="flex-1">
        <div className="flex justify-between items-start">
            <h4 className="text-sm font-semibold text-white">{event.message}</h4>
            <span className="text-xs text-slate-500 whitespace-nowrap ml-2">{timeString}</span>
        </div>
        {event.location && (
          <div className="flex flex-col mt-1 text-xs">
            <div className="flex items-center text-[#00D4FF]">
              <MapPin size={12} className="mr-1" />
              {event.location}
            </div>
            {event.organizationName && (
              <span className="text-slate-400 ml-4">{event.organizationName}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const EventFeed = ({ events }: { events: DashboardEvent[] }) => {
  // Sort events by timestamp
  const sortedEvents = events.sort((a, b) =>
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="h-full flex flex-col bg-[#0f1522] border-l border-slate-800">
      <div className="p-4 border-b border-slate-800">
        <h3 className="text-[#00D4FF] font-bold uppercase tracking-widest text-sm flex items-center justify-between">
          <div className="flex items-center">
            <span className="w-2 h-2 rounded-full bg-[#FF6B35] mr-2 animate-pulse"></span>
            Live Activity Feed
          </div>
          <span className="text-xs text-slate-400 font-normal">
            {sortedEvents.length} events
          </span>
        </h3>
      </div>
      <div className="flex-1 overflow-hidden relative p-4">
        <div className="absolute inset-0 overflow-y-auto no-scrollbar px-4 pb-4">
           {sortedEvents.map((event) => (
             <EventCard key={event.id} event={event} />
           ))}
           {sortedEvents.length === 0 && (
               <div className="text-slate-600 text-center mt-10 text-sm">Waiting for live events...</div>
           )}
        </div>
        {/* Fade at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#0f1522] to-transparent pointer-events-none"></div>
      </div>
    </div>
  );
};