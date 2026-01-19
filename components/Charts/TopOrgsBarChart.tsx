import React from 'react';

export interface TopOrganization {
  organization_id: string;
  organization_name: string;
  total_flights: number;
  rank: number;
}

export const TopOrgsBarChart = ({ data }: { data: TopOrganization[] }) => {
  if (!data || data.length === 0) {
    return <div className="text-slate-500 text-xs text-center">No data available</div>;
  }

  const maxFlights = Math.max(...data.map(d => d.total_flights));

  return (
    <div>
      <div className="text-[10px] text-slate-500 uppercase tracking-wide mb-3">Top 5 Orgs (Last 7 Days)</div>
      <div className="space-y-2">
        {data.map((org) => {
          const percentage = (org.total_flights / maxFlights) * 100;
          return (
            <div key={org.organization_id} className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 truncate flex-1 mr-2" title={org.organization_name}>
                  {org.organization_name}
                </span>
                <span className="text-white font-mono-numbers font-bold whitespace-nowrap">
                  {org.total_flights}
                </span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${percentage}%`,
                    background: `linear-gradient(90deg, #00D4FF 0%, #00ff88 100%)`
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
