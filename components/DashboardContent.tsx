'use client';

import React, { useState, useEffect } from 'react';
import CountUp from 'react-countup';
import dynamic from 'next/dynamic';
import { SidebarMetric, OverlayMetric, MiniStat } from './Metrics/MetricsBar';

// Dynamically import Globe with SSR disabled (Three.js/WebGL needs window)
const Globe = dynamic(() => import('./Globe/Globe').then(mod => ({ default: mod.Globe })), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="text-[#00D4FF]">Loading Globe...</div>
    </div>
  ),
});
import { EventFeed } from './EventFeed/EventFeed';
import { ActiveSites } from './Sidebar/ActiveSites';
import { ChartsSection } from './Charts/ChartsSection';
import { TopOrgsBarChart } from './Charts/TopOrgsBarChart';
import { fetchSiteLocations } from '../services/locationsService';
import { connectSocket } from '../services/socketService';
import { fetchLiveTrends, fetchDashboardMetrics, fetchDashboardEvents, fetchTopOrganizations, TopOrganization } from '../api/trends';
import { DashboardMetrics, DashboardEvent, SiteLocation, ServiceStatus, TrendData } from '../types';
import { Activity, Zap } from 'lucide-react';

export function DashboardContent() {
  const [sites, setSites] = useState<SiteLocation[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [events, setEvents] = useState<DashboardEvent[]>([]);
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [trendData, setTrendData] = useState<{missions: TrendData[], hours: TrendData[]}>({ missions: [], hours: [] });
  const [topOrgs, setTopOrgs] = useState<TopOrganization[]>([]);

  useEffect(() => {
    const loadSites = async () => {
      const newSites = await fetchSiteLocations();
      setSites(newSites);
    };

    // Initial load
    loadSites();

    // Poll every 1 hour for updates
    const interval = setInterval(loadSites, 3600000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Load initial metrics from Supabase view
    const loadMetrics = async () => {
      try {
        const metricsData = await fetchDashboardMetrics();
        setMetrics(metricsData);
      } catch (error) {
        console.error('Failed to load metrics:', error);
      }
    };

    loadMetrics();

    // Update metrics every 1 hour
    const metricsInterval = setInterval(async () => {
      try {
        const metricsData = await fetchDashboardMetrics();
        setMetrics(metricsData);
      } catch (error) {
        console.error('Failed to refresh metrics:', error);
      }
    }, 3600000);

    // Load initial events from Supabase view
    const loadEvents = async () => {
      try {
        const eventsData = await fetchDashboardEvents();
        setEvents(eventsData);
      } catch (error) {
        console.error('Failed to load events:', error);
      }
    };

    loadEvents();

    // Update events every 1 hour
    const eventsInterval = setInterval(async () => {
      try {
        const eventsData = await fetchDashboardEvents();
        setEvents(eventsData);
      } catch (error) {
        console.error('Failed to refresh events:', error);
      }
    }, 3600000);

    // Load top organizations data
    const loadTopOrgs = async () => {
      try {
        const orgsData = await fetchTopOrganizations();
        setTopOrgs(orgsData);
      } catch (error) {
        console.error('Failed to load top orgs:', error);
      }
    };

    loadTopOrgs();

    // Update top orgs every 1 hour
    const orgsInterval = setInterval(async () => {
      try {
        const orgsData = await fetchTopOrganizations();
        setTopOrgs(orgsData);
      } catch (error) {
        console.error('Failed to refresh top orgs:', error);
      }
    }, 3600000);

    // Load initial trend data from Supabase views
    const loadTrends = async () => {
      try {
        const trendsData = await fetchLiveTrends();
        if (trendsData.missions.length > 0 || trendsData.hours.length > 0) {
          setTrendData(trendsData);
        }
      } catch (error) {
        console.error('Failed to load trends:', error);
      }
    };

    loadTrends();

    // Update trends every 1 hour
    const trendsInterval = setInterval(async () => {
      try {
        const trendsData = await fetchLiveTrends();
        if (trendsData.missions.length > 0 || trendsData.hours.length > 0) {
          setTrendData(trendsData);
        }
      } catch (error) {
        console.error('Failed to refresh trends:', error);
      }
    }, 3600000);

    // Keep socket service for health status only
    const cleanup = connectSocket({
      onMetricsUpdate: () => {}, // Ignore mock metrics
      onNewEvent: () => {}, // Ignore mock events
      onMilestone: (m) => console.log('Milestone', m),
      onTrendUpdate: (m, h) => {}, // Ignore mock trends
      onHealthUpdate: (s) => setServices(s),
    });

    return () => {
      clearInterval(metricsInterval);
      clearInterval(eventsInterval);
      clearInterval(orgsInterval);
      clearInterval(trendsInterval);
      cleanup();
    };
  }, []);

  if (!metrics) return <div className="bg-[#0A0E17] h-screen w-full flex items-center justify-center text-[#00D4FF]">Initializing System...</div>;

  return (
    <div className="flex h-screen w-full bg-[#0A0E17] text-white overflow-hidden p-6 gap-6">
      
      {/* 1. LEFT COLUMN - Stats & Lists */}
      <div className="w-[340px] flex flex-col gap-8 flex-shrink-0 z-10">
        
        {/* Top Big Stat */}
        <div className="mt-2">
          <SidebarMetric 
            label="Missions" 
            value={trendData.missions.reduce((sum, m) => sum + m.value, 0)} 
            sublabel="Last 24 Hours" 
          />
        </div>

        {/* Trending/Active List */}
        <div className="flex-1 min-h-0 overflow-hidden">
            <ActiveSites sites={sites} />
        </div>

        {/* Bottom Stat Block - Only Bar Chart */}
        <div className="bg-[#141B2D]/50 rounded-2xl p-4 border border-white/5">
          <h3 className="text-slate-400 text-sm font-medium mb-3 flex items-center gap-2">
                <Activity size={16} /> Performance
            </h3>
          <TopOrgsBarChart data={topOrgs} />
        </div>
      </div>

      {/* 2. CENTER COLUMN - Visuals */}
      <div className="flex-1 flex flex-col relative rounded-[2rem] bg-[#0f1522] border border-white/5 overflow-hidden shadow-2xl">
        
        {/* Top Left Overlay Stats */}
        <div className="absolute top-8 left-10 z-10">
            <OverlayMetric label="Drones Online" value={metrics.dronesOnline} icon={Zap} />
            <div className="flex items-center space-x-2 mt-2">
                 <span className="w-2 h-2 rounded-full bg-[#00D4FF] animate-pulse"></span>
                 <span className="text-[#00D4FF] text-xs font-mono">LIVE TELEMETRY STREAM</span>
            </div>
        </div>

        {/* Main Globe Visualization */}
        <div className="flex-1 relative">
            <Globe sites={sites} />
        </div>

        {/* Bottom Charts Area */}
        <div className="absolute bottom-0 w-full h-40 bg-gradient-to-t from-[#0A0E17] via-[#0A0E17]/80 to-transparent z-10 flex flex-col justify-end">
            <ChartsSection missionData={trendData.missions} flightHourData={trendData.hours} />
        </div>
      </div>

      {/* 3. RIGHT COLUMN - Feed */}
      <div className="w-[360px] flex flex-col flex-shrink-0 z-10 gap-4">
        
        {/* Feed Header */}
        <div className="flex items-center justify-between px-2">
             <h3 className="text-lg font-medium text-slate-200">Data Stream</h3>
             <div className="text-xs font-mono text-slate-500">{new Date().toLocaleTimeString()}</div>
        </div>

        {/* Main Feed */}
        <div className="flex-1 bg-[#0f1522]/50 rounded-2xl border border-white/5 overflow-hidden">
            <EventFeed events={events} />
        </div>

        {/* System Health Footer Compact */}
        <div className="bg-[#141B2D]/50 rounded-xl p-4 border border-white/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase">System Status</span>
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {services.slice(0,4).map(s => (
              <div key={s.name} className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-400">{s.name}</span>
                        <span className={`w-1.5 h-1.5 rounded-full ${s.status === 'healthy' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    </div>
                ))}
             </div>
        </div>
      </div>

    </div>
  );
}
