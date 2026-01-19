import React, { useMemo, memo } from 'react';
import { SiteLocation } from '../../types';
import { MapPin } from 'lucide-react';

// Memoized site row to prevent unnecessary re-renders
const SiteRow = memo(({ site, index }: { site: SiteLocation; index: number }) => (
  <div className="group flex items-center justify-between p-2 rounded-lg hover:bg-[#141B2D] transition-colors cursor-default">
    <div className="flex items-center space-x-2 flex-1 min-w-0">
      <span className="text-xs font-bold text-slate-500 w-4">{index + 1}</span>
      <div className="flex flex-col min-w-0 flex-1">
        <span className="text-xs font-medium text-slate-200 truncate">{site.name}</span>
        <span className="text-[9px] text-slate-500 truncate">{site.organizationName}</span>
      </div>
    </div>
    <div className="flex items-center space-x-1 flex-shrink-0">
      {site.isActive && <div className="w-1 h-1 rounded-full bg-[#00D4FF] animate-pulse"></div>}
      <span className="text-xs font-bold font-mono-numbers text-white">{site.activeDrones}</span>
    </div>
  </div>
));

SiteRow.displayName = 'SiteRow';

export const ActiveSites = ({ sites }: { sites: SiteLocation[] }) => {
  // Filter to only active sites (with drones) - same as displayed on globe
  const activeSites = useMemo(() => {
    return sites
      .filter(s => s.isActive && s.activeDrones > 0)
      .sort((a, b) => b.activeDrones - a.activeDrones);
  }, [sites]);

  const totalDrones = useMemo(() => {
    return activeSites.reduce((sum, site) => sum + site.activeDrones, 0);
  }, [activeSites]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between mb-2">
        <span>Active Hubs ({activeSites.length})</span>
        <span className="text-xs text-[#00D4FF] font-mono">{totalDrones} drones</span>
      </h3>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-0.5 pr-1">
        {activeSites.map((site, index) => (
          <SiteRow key={site.id} site={site} index={index} />
        ))}
        {activeSites.length === 0 && (
          <div className="text-center text-slate-600 text-xs py-4">No active hubs</div>
        )}
      </div>
    </div>
  );
};
