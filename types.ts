export interface SiteLocation {
  id: string;
  name: string;
  coordinates: { lat: number; lng: number };
  isActive: boolean;
  activeDrones: number;
  organizationName: string;  // For tooltip display
  region: 'us' | 'eu';       // For filtering if needed
}

export interface DashboardMetrics {
  activeMissions: number;
  dronesOnline: number;
  flightHoursToday: number;
  countriesActive: number;
  totalCustomers: number;
}

export type EventType = 'mission_complete' | 'drone_online' | 'drone_crash' | 'milestone';

export interface DashboardEvent {
  id: string;
  type: EventType;
  message: string;
  location?: string;
  organizationName?: string;
  timestamp: Date;
  icon: string;
}

export interface ServiceStatus {
  name: string;
  status: 'healthy' | 'degraded' | 'outage';
  latency?: number;
}

export interface TrendData {
  timestamp: string;
  value: number;
}

export interface Milestone {
  type: 'flight_hours' | 'missions' | 'customers';
  value: number;
  message: string;
}

export interface AlarmEvent {
  id: string;
  source: 'integration' | 'automation' | 'internal';
  severity: number; // 1=info, 2=warning, 3=critical
  message: string;
  type: string;
  location?: string;
  siteName?: string;
  organizationName?: string;
  timestamp: Date;
  acknowledged: boolean;
  icon: string;
}
