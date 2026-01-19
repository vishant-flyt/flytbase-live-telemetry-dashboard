import React from 'react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendData } from '../../types';

// Custom tooltip component with full date/time and timezone
const CustomTooltip = ({ active, payload, label, unit, fullDate }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1a1f35]/95 backdrop-blur-md border border-white/20 rounded-lg px-4 py-3 shadow-xl min-w-[200px]">
        <p className="text-slate-400 text-[11px] mb-1 font-medium">
          {fullDate || label}
        </p>
        <p className="text-white font-bold text-xl font-mono">
          {payload[0].value}{unit}
        </p>
      </div>
    );
  }
  return null;
};

const MinimalChart = ({ data, color, unit = '' }: { data: TrendData[], color: string, unit?: string }) => {
  // Custom tooltip wrapper to pass full timestamp
  const tooltipFormatter = (props: any) => {
    if (props.active && props.payload && props.payload.length) {
      const dataPoint = props.payload[0].payload;
      return <CustomTooltip {...props} fullDate={dataPoint.timestamp} unit={unit} />;
    }
    return null;
  };

  return (
    <div className="h-24 w-full opacity-60 hover:opacity-100 transition-opacity duration-300">
        <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
            <defs>
            <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="100%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
            </defs>
            <Tooltip content={tooltipFormatter} />
            <Area 
                type="monotone" 
                dataKey="value" 
                stroke={color} 
                strokeWidth={2}
                fill={`url(#grad-${color})`} 
                isAnimationActive={true}
            />
        </AreaChart>
        </ResponsiveContainer>
    </div>
  );
};

export const ChartsSection = ({ missionData, flightHourData }: { missionData: TrendData[], flightHourData: TrendData[] }) => {
  // Calculate stats
  const latestMissions = missionData.length > 0 ? missionData[missionData.length - 1].value : 0;
  const totalMissions = missionData.reduce((sum, point) => sum + point.value, 0);
  
  // Calculate average flight time per hour instead of total
  const totalHours = flightHourData.reduce((sum, point) => sum + point.value, 0);
  const avgHoursPerHour = flightHourData.length > 0 ? totalHours / flightHourData.length : 0;
  const latestHours = flightHourData.length > 0 ? flightHourData[flightHourData.length - 1].value : 0;
  
  console.warn('📊 Chart Debug:');
  console.warn(`  Mission points: ${missionData.length}, Total: ${totalMissions}`);
  console.warn(`  Hour points: ${flightHourData.length}, Avg: ${avgHoursPerHour.toFixed(1)}h/hr`);
  if (missionData.length > 0) {
    console.warn('  Sample mission:', missionData[0]);
  }
  if (flightHourData.length > 0) {
    console.warn('  Sample hours:', flightHourData[0]);
  }
  
  return (
    <div className="grid grid-cols-2 gap-8 w-full px-8 pb-6">
      <div className="flex flex-col">
         <div className="flex justify-between items-end mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Missions (24h)</span>
            <div className="flex items-baseline gap-2">
              <span className="text-[#00D4FF] font-mono font-bold text-lg">{totalMissions}</span>
              <span className="text-slate-500 text-xs">total</span>
            </div>
         </div>
         <MinimalChart data={missionData} color="#00D4FF" unit=" flights" />
         <div className="text-[10px] text-slate-500 mt-1 flex justify-between">
           <span>Hourly flight starts</span>
           <span>Current: {latestMissions}</span>
         </div>
      </div>
      <div className="flex flex-col">
         <div className="flex justify-between items-end mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Flight Time</span>
            <div className="flex items-baseline gap-2">
              <span className="text-[#FF6B35] font-mono font-bold text-lg">{avgHoursPerHour.toFixed(1)}</span>
              <span className="text-slate-500 text-xs">h/hr</span>
            </div>
         </div>
         <MinimalChart data={flightHourData} color="#FF6B35" unit="h" />
         <div className="text-[10px] text-slate-500 mt-1 flex justify-between">
           <span>Average per hour (24h)</span>
           <span>Current: {latestHours.toFixed(1)}h</span>
         </div>
      </div>
    </div>
  );
};
