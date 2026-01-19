import React from 'react';
import CountUp from 'react-countup';
import { LucideIcon } from 'lucide-react';

export const SidebarMetric = ({ label, value, sublabel }: { label: string, value: number, sublabel?: string }) => (
  <div className="flex flex-col">
    <h3 className="text-xl font-medium text-slate-400 mb-1">{label}</h3>
    <div className="text-6xl font-bold font-mono-numbers text-white tracking-tighter">
      <CountUp key={value} end={value} duration={2.5} separator="," />
    </div>
    {sublabel && <span className="text-sm text-[#00D4FF] mt-1">{sublabel}</span>}
  </div>
);

export const OverlayMetric = ({ label, value, icon: Icon }: { label: string, value: number, icon?: LucideIcon }) => (
  <div className="flex flex-col">
    <div className="flex items-center space-x-2 mb-2">
        <h3 className="text-2xl font-medium text-slate-200">{label}</h3>
        {Icon && <Icon className="text-slate-400" size={20} />}
    </div>
    <div className="text-7xl font-bold font-mono-numbers text-white tracking-tighter drop-shadow-lg">
      <CountUp key={value} end={value} duration={2} separator="," />
    </div>
  </div>
);

export const MiniStat = ({ label, value, color = "text-white" }: { label: string, value: string | number, color?: string }) => (
  <div className="flex flex-col">
    <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{label}</span>
    <span className={`text-xl font-mono-numbers font-bold ${color}`}>
        {typeof value === 'number' ? <CountUp key={value} end={value} separator="," /> : value}
    </span>
  </div>
);
