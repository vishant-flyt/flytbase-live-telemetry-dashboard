import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables for alarms!');
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  db: { schema: 'public' }
});

export interface AlarmNotification {
  alarm_id: string;
  alarm_source: 'integration' | 'automation' | 'internal';
  region: 'us' | 'eu';
  created_at: string;
  severity: number; // 1=info, 2=warning, 3=critical
  alarm_message: string;
  alarm_type: string;
  acknowledged: boolean;
  archived: boolean;
  site_id: string | null;
  site_name: string | null;
  latitude: number | null;
  longitude: number | null;
  org_name: string | null;
  metadata: any;
}

export async function fetchLiveAlarms(limit?: number): Promise<AlarmNotification[]> {
  console.log('🚨 Fetching live alarms from Supabase...');

  try {
    let query = supabase
      .from('v_live_dashboard_alarms')
      .select('*');
    
    // Only apply limit if specified (for feed display), otherwise get all alarms
    if (limit) {
      query = query.limit(limit);
    }
    
    const { data, error } = await query;

    if (error) {
      console.error('❌ Alarms view error:', error);
      return [];
    }

    console.log(`✅ Loaded ${data?.length || 0} alarms from Supabase`);
    
    if (data && data.length > 0) {
      console.log('🔍 Sample alarm:', data[0]);
      
      // Count by severity
      const criticalCount = data.filter(a => a.severity === 3).length;
      const warningCount = data.filter(a => a.severity === 2).length;
      const infoCount = data.filter(a => a.severity === 1).length;
      
      console.log(`📊 Alarms by severity: Critical=${criticalCount}, Warning=${warningCount}, Info=${infoCount}`);
    }

    return data || [];
  } catch (err) {
    console.error('❌ Exception fetching alarms:', err);
    return [];
  }
}

export async function getActiveAlarmCount(): Promise<{
  total: number;
  critical: number;
  warning: number;
  unacknowledged: number;
}> {
  try {
    const { data, error } = await supabase
      .from('v_live_dashboard_alarms')
      .select('severity, acknowledged');

    if (error || !data) {
      return { total: 0, critical: 0, warning: 0, unacknowledged: 0 };
    }

    return {
      total: data.length,
      critical: data.filter(a => a.severity === 3).length,
      warning: data.filter(a => a.severity === 2).length,
      unacknowledged: data.filter(a => !a.acknowledged).length
    };
  } catch (err) {
    console.error('❌ Exception fetching alarm count:', err);
    return { total: 0, critical: 0, warning: 0, unacknowledged: 0 };
  }
}
