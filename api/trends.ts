import { createClient } from '@supabase/supabase-js';
import { TrendData, DashboardMetrics, DashboardEvent } from '../types';

export interface TopOrganization {
  organization_id: string;
  organization_name: string;
  total_flights: number;
  rank: number;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables!');
  console.error('Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY');
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  db: { schema: 'public' }
});

export async function fetchLiveTrends(): Promise<{
  missions: TrendData[];
  hours: TrendData[];
}> {
  console.log('📈 Fetching live trend data from views...');

  try {
    // Query both views in parallel
    const [missionsResponse, hoursResponse] = await Promise.all([
      supabase.from('v_live_missions_per_hour').select('*'),
      supabase.from('v_live_flight_hours').select('*')
    ]);

    if (missionsResponse.error) {
      console.error('❌ Missions view error:', missionsResponse.error);
    }
    if (hoursResponse.error) {
      console.error('❌ Hours view error:', hoursResponse.error);
    }

    // Debug: Log raw data
    console.warn('🔍 Raw Data from Supabase:');
    console.warn(`  Missions rows: ${missionsResponse.data?.length || 0}`);
    console.warn(`  Hours rows: ${hoursResponse.data?.length || 0}`);
    if (hoursResponse.data && hoursResponse.data.length > 0) {
      console.warn('  Sample raw hour data:', hoursResponse.data.slice(0, 3));
    }

    // Transform to TrendData format (limit to last 24 hours only)
    const missions: TrendData[] = (missionsResponse.data || [])
      .slice(-24) // Take only last 24 hours
      .map((row: any) => {
        const date = new Date(row.hour);
        return {
          timestamp: date.toLocaleString('en-US', { 
            month: 'short',
            day: 'numeric',
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false,
            timeZoneName: 'short'
          }),
          value: parseInt(row.mission_count) || 0
        };
      });

    const hours: TrendData[] = (hoursResponse.data || [])
      .slice(-24) // Take only last 24 hours
      .map((row: any) => {
        const date = new Date(row.hour);
        return {
          timestamp: date.toLocaleString('en-US', { 
            month: 'short',
            day: 'numeric',
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false,
            timeZoneName: 'short'
          }),
          value: parseFloat(row.flight_hours) || 0
        };
      });

    console.log('✅ Trend data loaded:', missions.length, 'mission points,', hours.length, 'hour points');
    
    if (missions.length > 0) {
      const totalMissions = missions.reduce((sum, m) => sum + m.value, 0);
      console.log('📊 Mission stats:', {
        total: totalMissions,
        latest: missions[missions.length - 1].value,
        points: missions.length,
        sample: missions.slice(0, 3).map(m => `${m.timestamp}: ${m.value}`)
      });
      console.log('   Expected from DB: 564 missions');
    }
    if (hours.length > 0) {
      const totalHours = hours.reduce((sum, h) => sum + h.value, 0);
      console.log('📊 Flight hours stats:', {
        total: totalHours.toFixed(2),
        latest: hours[hours.length - 1].value.toFixed(2),
        points: hours.length,
        sample: hours.slice(0, 3).map(h => `${h.timestamp}: ${h.value}`)
      });
      console.log('   Expected from DB: 135.72 hours');
      console.log('   ⚠️ DISCREPANCY CHECK:', totalHours.toFixed(2) === '135.72' ? '✅ Match!' : `❌ Mismatch! Got ${totalHours.toFixed(2)}`);
    }

    return { missions, hours };
  } catch (err) {
    console.error('❌ Exception fetching trends:', err);
    return { missions: [], hours: [] };
  }
}

export async function fetchDashboardMetrics(): Promise<DashboardMetrics> {
  console.log('📊 Fetching dashboard metrics from v_live_dashboard_metrics view...');

  try {
    const { data, error } = await supabase
      .from('v_live_dashboard_metrics')
      .select('*')
      .single();

    if (error) {
      console.error('❌ Metrics view error:', error);
      return {
        activeMissions: 0,
        dronesOnline: 0,
        flightHoursToday: 0,
        countriesActive: 0,
        totalCustomers: 0
      };
    }

    console.log('✅ Metrics loaded:', data);

    return {
      activeMissions: data.active_missions || 0,
      dronesOnline: data.drones_online || 0,
      flightHoursToday: data.flight_hours_today || 0,
      countriesActive: data.countries_active || 0,
      totalCustomers: data.total_customers || 0
    };
  } catch (err) {
    console.error('❌ Exception fetching metrics:', err);
    return {
      activeMissions: 0,
      dronesOnline: 0,
      flightHoursToday: 0,
      countriesActive: 0,
      totalCustomers: 0
    };
  }
}

export async function fetchDashboardEvents(): Promise<DashboardEvent[]> {
  console.log('📡 Fetching dashboard events from v_live_dashboard_events view...');

  try {
    const { data, error } = await supabase
      .from('v_live_dashboard_events')
      .select('*')
      .order('event_timestamp', { ascending: false });
      // No limit - fetch all events from last 24h to get accurate count

    if (error) {
      console.error('❌ Events view error:', error);
      return [];
    }

    console.log('✅ Events loaded:', data?.length || 0);

    // Map icons based on event type
    const iconMap: Record<string, string> = {
      mission_complete: '✅',
      drone_online: '🛸',
      drone_crash: '💥',
      milestone: '🏆'
    };

    return (data || []).map((row: any) => ({
      id: row.event_id,
      type: row.event_type,
      message: row.message,
      location: row.location,
      organizationName: row.organization_name,
      timestamp: new Date(row.event_timestamp),
      icon: iconMap[row.event_type] || '📌'
    }));
  } catch (err) {
    console.error('❌ Exception fetching events:', err);
    return [];
  }
}

export async function fetchTopOrganizations(): Promise<TopOrganization[]> {
  console.log('📊 Fetching top organizations by flights (last 7 days)...');

  try {
    const { data, error } = await supabase
      .from('v_live_top_orgs_by_flights')
      .select('*')
      .order('total_flights', { ascending: false })
      .limit(5);

    if (error) {
      console.error('❌ Top orgs view error:', error);
      return [];
    }

    console.log('✅ Top organizations loaded:', data?.length || 0);

    return (data || []).map((row: any) => ({
      organization_id: row.organization_id,
      organization_name: row.organization_name,
      total_flights: parseInt(row.total_flights) || 0,
      rank: row.rank
    }));
  } catch (err) {
    console.error('❌ Exception fetching top organizations:', err);
    return [];
  }
}
