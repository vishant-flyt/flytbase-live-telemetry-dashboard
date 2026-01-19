import { SiteLocation } from '../types';
import { fetchLiveSites } from '../api/sites';

// Helper to generate random coordinates roughly on land masses (approximation)
const generateRandomSites = (count: number): SiteLocation[] => {
  const sites: SiteLocation[] = [];
  for (let i = 0; i < count; i++) {
    // Bias towards northern hemisphere and populated longitudes for realism
    const lat = (Math.random() * 140) - 60; // -60 to 80
    const lng = (Math.random() * 360) - 180;
    
    // Simple logic to determine if "active" (Green) or "inactive" (Red)
    // In the reference, Green is usually positive/active, Red is negative/inactive
    const isActive = Math.random() > 0.4; 
    
    // Magnitude (Height of spike)
    const activeDrones = Math.floor(Math.random() * 20) + 1;

    sites.push({
      id: `gen-site-${i}`,
      name: `Site ${i}`,
      coordinates: { lat, lng },
      isActive,
      activeDrones,
      organizationName: `Organization ${i}`,
      region: Math.random() > 0.5 ? 'us' : 'eu'
    });
  }
  return sites;
};

// Hand-picked major hubs for list display (with new fields)
const majorHubs: SiteLocation[] = [
  { id: "site-sf", name: "San Francisco", coordinates: { lat: 37.7749, lng: -122.4194 }, isActive: true, activeDrones: 45, organizationName: "FlytBase US", region: 'us' },
  { id: "site-sg", name: "Singapore", coordinates: { lat: 1.3521, lng: 103.8198 }, isActive: true, activeDrones: 32, organizationName: "FlytBase Asia", region: 'us' },
  { id: "site-ln", name: "London", coordinates: { lat: 51.5074, lng: -0.1278 }, isActive: false, activeDrones: 0, organizationName: "FlytBase EU", region: 'eu' },
  { id: "site-tk", name: "Tokyo", coordinates: { lat: 35.6762, lng: 139.6503 }, isActive: true, activeDrones: 28, organizationName: "FlytBase Japan", region: 'us' },
  { id: "site-ny", name: "New York", coordinates: { lat: 40.7128, lng: -74.0060 }, isActive: true, activeDrones: 38, organizationName: "FlytBase Americas", region: 'us' },
  { id: "site-bl", name: "Berlin", coordinates: { lat: 52.5200, lng: 13.4050 }, isActive: true, activeDrones: 15, organizationName: "FlytBase Germany", region: 'eu' },
];

export const mockSites: SiteLocation[] = [
  ...majorHubs,
  ...generateRandomSites(250) // Generate 250 random points for visual density
];

export const fetchSiteLocations = async (): Promise<SiteLocation[]> => {
  console.log('🔄 Fetching site locations...');
  
  try {
    const realSites = await fetchLiveSites();
    console.log('📡 Received from Supabase:', realSites.length, 'sites');
    
    if (realSites.length === 0) {
      console.warn('⚠️ No real sites found from Supabase, using mock data');
      console.warn('Check: 1) .env.local exists, 2) Supabase credentials are correct, 3) View has data');
      return mockSites;
    }
    
    console.log(`✅ Loaded ${realSites.length} real sites from Supabase`);
    console.log('📍 Sample site:', realSites[0]);
    
    return realSites.map(site => ({
      id: site.id,
      name: site.name,
      coordinates: site.coordinates,
      isActive: site.isActive,
      activeDrones: site.activeDeviceCount,
      organizationName: site.organizationName,
      region: site.region
    }));
  } catch (error) {
    console.error('❌ Error fetching live sites:', error);
    console.error('Falling back to mock data');
    return mockSites; // Fallback to mock on error
  }
};
