import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables!');
  console.error('Please create .env.local with:');
  console.error('NEXT_PUBLIC_SUPABASE_URL=your_url');
  console.error('NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key');
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  db: { schema: 'public' }
});

export interface LiveSite {
  id: string;
  name: string;
  coordinates: { lat: number; lng: number };
  organizationName: string;
  isActive: boolean;
  activeDeviceCount: number;
  region: 'us' | 'eu';
}

export async function fetchLiveSites(): Promise<LiveSite[]> {
  console.log('🔌 Connecting to Supabase...');
  console.log('   URL:', supabaseUrl);
  console.log('   Key exists:', !!supabaseKey);
  
  try {
    const { data, error } = await supabase
      .from('v_live_dashboard_sites')
      .select('*')
      .order('is_active', { ascending: false })
      .order('active_device_count', { ascending: false });

    if (error) {
      console.error('❌ Supabase query error:', error);
      console.error('   Code:', error.code);
      console.error('   Message:', error.message);
      console.error('   Details:', error.details);
      return [];
    }

    console.log('✅ Supabase query successful!');
    console.log('   Rows returned:', data?.length || 0);
    
    if (data && data.length > 0) {
      console.log('   Sample row:', data[0]);
    }

    return (data || []).map(row => ({
      id: row.site_id,
      name: row.site_name || 'Unknown Site',
      coordinates: {
        lat: row.latitude,
        lng: row.longitude
      },
      organizationName: row.org_name || 'Unknown Organization',
      isActive: row.is_active || false,
      activeDeviceCount: row.active_device_count || 0,
      region: row.region
    }));
  } catch (err) {
    console.error('❌ Exception fetching live sites:', err);
    return [];
  }
}
