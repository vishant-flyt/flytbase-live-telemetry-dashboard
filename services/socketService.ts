import { DashboardEvent, DashboardMetrics, Milestone, TrendData, ServiceStatus } from '../types';

interface SocketHandlers {
  onMetricsUpdate: (metrics: DashboardMetrics) => void;
  onNewEvent: (event: DashboardEvent) => void;
  onMilestone: (milestone: Milestone) => void;
  onTrendUpdate: (missions: TrendData[], flightHours: TrendData[]) => void;
  onHealthUpdate: (services: ServiceStatus[]) => void;
}

const cities = ["Singapore", "Dubai", "Tokyo", "Berlin", "San Francisco", "Mumbai", "London", "Paris"];
const eventTypes: { type: any, icon: string, msg: string }[] = [
  { type: "mission_complete", icon: "✅", msg: "Mission completed" },
  { type: "drone_online", icon: "🛸", msg: "Drone came online" },
  { type: "new_customer", icon: "🚀", msg: "New customer onboarded" },
];

let currentMetrics: DashboardMetrics = {
  activeMissions: 23,
  dronesOnline: 156,
  flightHoursToday: 847.5,
  countriesActive: 12,
  totalCustomers: 205
};

const mockServices: ServiceStatus[] = [
  { name: "API Gateway", status: "healthy", latency: 45 },
  { name: "Database", status: "healthy", latency: 12 },
  { name: "Streaming", status: "healthy", latency: 23 },
  { name: "MQTT Broker", status: "degraded", latency: 150 },
  { name: "Auth Service", status: "healthy", latency: 34 },
  { name: "Telemetry", status: "healthy", latency: 28 },
];

export const connectSocket = (handlers: SocketHandlers) => {
  // Initial Data
  handlers.onMetricsUpdate(currentMetrics);
  handlers.onHealthUpdate(mockServices);

  // Generate initial trend data
  const missions: TrendData[] = Array.from({ length: 24 }, (_, i) => ({
    timestamp: `${i}:00`,
    value: Math.floor(Math.random() * 40) + 10
  }));
  const hours: TrendData[] = Array.from({ length: 7 }, (_, i) => ({
    timestamp: `Day ${i+1}`,
    value: Math.floor(Math.random() * 500) + 500
  }));
  handlers.onTrendUpdate(missions, hours);


  // Simulate Metric Updates (Every 2s)
  const metricInterval = setInterval(() => {
    currentMetrics = {
      ...currentMetrics,
      activeMissions: currentMetrics.activeMissions + (Math.random() > 0.5 ? 1 : -1),
      dronesOnline: currentMetrics.dronesOnline + (Math.random() > 0.7 ? 1 : -1),
      flightHoursToday: parseFloat((currentMetrics.flightHoursToday + 0.1).toFixed(1)),
    };
    handlers.onMetricsUpdate(currentMetrics);
  }, 2000);

  // Simulate Event Stream (Every 4-8s)
  const eventInterval = setInterval(() => {
    const randomType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const randomCity = cities[Math.floor(Math.random() * cities.length)];
    
    const newEvent: DashboardEvent = {
      id: Math.random().toString(36).substr(2, 9),
      type: randomType.type,
      message: randomType.msg,
      location: randomCity,
      timestamp: new Date(),
      icon: randomType.icon
    };
    handlers.onNewEvent(newEvent);
  }, 5000);

  // Simulate Occasional Service Fluctuation (Every 15s)
  const healthInterval = setInterval(() => {
    const newServices = mockServices.map(s => ({
      ...s,
      latency: s.status === 'healthy' ? Math.floor(Math.random() * 50) + 10 : Math.floor(Math.random() * 200) + 100,
      status: Math.random() > 0.9 ? (Math.random() > 0.5 ? 'degraded' : 'healthy') : s.status
    })) as ServiceStatus[];
    handlers.onHealthUpdate(newServices);
  }, 15000);

  return () => {
    clearInterval(metricInterval);
    clearInterval(eventInterval);
    clearInterval(healthInterval);
  };
};
