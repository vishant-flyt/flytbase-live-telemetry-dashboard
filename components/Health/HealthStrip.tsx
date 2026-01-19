import React from 'react';
import { ServiceStatus } from '../../types';

export const HealthStrip = ({ services }: { services: ServiceStatus[] }) => {
  return (
    <div className="w-full h-full bg-[#05080f] flex items-center justify-between px-8 border-t border-slate-900">
        <div className="text-slate-500 text-xs font-mono">SYSTEM STATUS</div>
        <div className="flex space-x-8">
            {services.map((service, idx) => {
                let color = 'bg-green-500';
                if (service.status === 'degraded') color = 'bg-yellow-500';
                if (service.status === 'outage') color = 'bg-red-500';

                return (
                    <div key={idx} className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${color} ${service.status !== 'healthy' ? 'animate-ping' : ''}`}></div>
                        <span className="text-xs text-slate-300 font-medium uppercase">{service.name}</span>
                        <span className="text-[10px] text-slate-600 font-mono">{service.latency}ms</span>
                    </div>
                );
            })}
        </div>
        <div className="text-slate-600 text-xs font-mono">
            {new Date().toISOString().split('T')[0]} <span className="text-[#00D4FF]">LIVE</span>
        </div>
    </div>
  );
};
