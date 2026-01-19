# Live Dashboard Architecture
**Flytbase Live Dashboard - Data Flow & Architecture**
**Date**: January 17, 2026

---

## 📊 High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         SUPABASE (PostgreSQL)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Production Data Sources                                  │  │
│  │  • mongo_us_prod_flyt_now_auto.*                         │  │
│  │  • mongo_eu_prod_flyt_now_auto.*                         │  │
│  │  • integration_alarm_logs                                │  │
│  │  • flight_logs, sites, devices, organizations            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                           ↓                                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Materialized Views (v_live_*)                           │  │
│  │  • v_live_dashboard_metrics      (aggregate stats)       │  │
│  │  • v_live_dashboard_alarms       (last 24h alarms)       │  │
│  │  • v_live_dashboard_events       (last 24h events)       │  │
│  │  • v_live_dashboard_sites        (active sites)          │  │
│  │  • v_live_missions_per_hour      (hourly trends)         │  │
│  │  • v_live_flight_hours           (hourly flight hrs)     │  │
│  │  • v_live_top_orgs_by_flights    (top 5 orgs)           │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                           ↓
                    REST API (Supabase Client)
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│                  FRONTEND (React + Vite)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  API Layer (/api/)                                        │  │
│  │  • alarms.ts     → fetchLiveAlarms()                     │  │
│  │  • trends.ts     → fetchDashboardMetrics()               │  │
│  │  •               → fetchDashboardEvents()                │  │
│  │  •               → fetchLiveTrends()                     │  │
│  │  •               → fetchTopOrganizations()               │  │
│  │  • sites.ts      → fetchSiteLocations()                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                           ↓                                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  State Management (App.tsx - React Hooks)                │  │
│  │  • useState for: sites, metrics, events, alarms, etc.    │  │
│  │  • useEffect with setInterval for polling               │  │
│  └──────────────────────────────────────────────────────────┘  │
│                           ↓                                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  UI Components                                            │  │
│  │  • Globe (sites visualization)                           │  │
│  │  • MetricsBar (stats display)                            │  │
│  │  • EventFeed (events & alarms)                           │  │
│  │  • ChartsSection (trend graphs)                          │  │
│  │  • ActiveSites (site list)                               │  │
│  │  • TopOrgsBarChart (org performance)                     │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagram - Live Updates

```
┌─────────────────────────────────────────────────────────────────────┐
│  Browser (Live Dashboard)                                            │
│                                                                       │
│  Component: App.tsx                                                   │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │  useEffect Hook - Initialization & Polling                   │    │
│  │                                                              │    │
│  │  ┌──────────────────────────────────────────────┐          │    │
│  │  │  On Mount (Initial Load)                      │          │    │
│  │  │  1. loadSites()          → every 30s         │          │    │
│  │  │  2. loadMetrics()        → every 30s         │          │    │
│  │  │  3. loadEvents()         → every 30s         │          │    │
│  │  │  4. loadAlarms()         → every 30s         │          │    │
│  │  │  5. loadTrends()         → every 60s         │          │    │
│  │  │  6. loadTopOrgs()        → every 60s         │          │    │
│  │  │  7. connectSocket()      → health status     │          │    │
│  │  └──────────────────────────────────────────────┘          │    │
│  │                                                              │    │
│  │  Each load function:                                         │    │
│  │  ┌────────────────────────────────────────────┐            │    │
│  │  │ 1. Call API function (e.g., fetchLiveAlarms) │          │    │
│  │  │ 2. API → Supabase query                     │            │    │
│  │  │ 3. Get data from view                        │            │    │
│  │  │ 4. Transform data                            │            │    │
│  │  │ 5. Update React state (setState)            │            │    │
│  │  │ 6. UI re-renders automatically               │            │    │
│  │  └────────────────────────────────────────────┘            │    │
│  │                                                              │    │
│  │  setInterval timers maintain continuous updates             │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │  React State (in-memory)                                     │    │
│  │  • sites: SiteLocation[]                                     │    │
│  │  • metrics: DashboardMetrics                                 │    │
│  │  • events: DashboardEvent[]                                  │    │
│  │  • alarms: AlarmEvent[]                                      │    │
│  │  • trendData: {missions: [], hours: []}                     │    │
│  │  • topOrgs: TopOrganization[]                               │    │
│  │  • services: ServiceStatus[]                                │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                           ↓                                           │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │  UI Automatically Re-renders                                 │    │
│  │  • Globe updates with new site positions                     │    │
│  │  • Metrics update (missions, alarms, drones, etc.)          │    │
│  │  • Event feed adds new entries                              │    │
│  │  • Charts update with latest trend data                     │    │
│  └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## ⚡ Detailed Data Flow - Alarm Updates Example

```
Time: 0s (User opens dashboard)
┌───────────────────────────────────────────────────────────────┐
│  1. Browser renders App.tsx                                    │
│     Initial state: alarms = []                                │
└───────────────────────────────────────────────────────────────┘
                           ↓
┌───────────────────────────────────────────────────────────────┐
│  2. useEffect() runs - calls loadAlarms()                     │
└───────────────────────────────────────────────────────────────┘
                           ↓
┌───────────────────────────────────────────────────────────────┐
│  3. loadAlarms() → fetchLiveAlarms() (api/alarms.ts)         │
│     console.log('🚨 Fetching live alarms from Supabase...')  │
└───────────────────────────────────────────────────────────────┘
                           ↓
┌───────────────────────────────────────────────────────────────┐
│  4. Supabase Client Query                                     │
│     supabase                                                  │
│       .from('v_live_dashboard_alarms')                       │
│       .select('*')                                           │
└───────────────────────────────────────────────────────────────┘
                           ↓
┌───────────────────────────────────────────────────────────────┐
│  5. Supabase Executes View Query                             │
│     SELECT alarm_id, alarm_source, severity, ...             │
│     FROM v_live_dashboard_alarms                             │
│     (queries mongo_us and mongo_eu integration_alarm_logs)   │
└───────────────────────────────────────────────────────────────┘
                           ↓
┌───────────────────────────────────────────────────────────────┐
│  6. Return Data (e.g., 134 alarm records)                    │
│     [{alarm_id: "...", severity: 3, org_name: "CSX GIS"}, …] │
└───────────────────────────────────────────────────────────────┘
                           ↓
┌───────────────────────────────────────────────────────────────┐
│  7. Transform Data in loadAlarms()                           │
│     Map to AlarmEvent[] format with icons, timestamps        │
└───────────────────────────────────────────────────────────────┘
                           ↓
┌───────────────────────────────────────────────────────────────┐
│  8. Update State: setAlarms(formattedAlarms)                 │
│     console.log('🎯 Alarms state updated! Count: 134')       │
└───────────────────────────────────────────────────────────────┘
                           ↓
┌───────────────────────────────────────────────────────────────┐
│  9. React Re-renders Components                              │
│     • Sidebar shows: "Missions: 542"                         │
│     • Globe overlay shows: "134 Alarms (24h)"                │
│     • EventFeed displays 134 alarm cards                     │
└───────────────────────────────────────────────────────────────┘
                           ↓
Time: 30s (Automatic refresh)
┌───────────────────────────────────────────────────────────────┐
│  10. setInterval triggers loadAlarms() again                 │
│      Process repeats from step 3                             │
│      (Every 30 seconds, forever)                             │
└───────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Component Hierarchy

```
App.tsx (Root Component)
│
├─ useEffect Hooks (Data Loading & Polling)
│  ├─ loadSites()      → updates sites state
│  ├─ loadMetrics()    → updates metrics state
│  ├─ loadEvents()     → updates events state
│  ├─ loadAlarms()     → updates alarms state
│  ├─ loadTrends()     → updates trendData state
│  └─ loadTopOrgs()    → updates topOrgs state
│
└─ UI Layout (3 Columns)
   │
   ├─ LEFT COLUMN (340px)
   │  ├─ <SidebarMetric>
   │  │  └─ Shows: Missions count (from trendData sum)
   │  ├─ <ActiveSites>
   │  │  └─ Shows: Top active sites (from sites state)
   │  └─ <TopOrgsBarChart>
   │     └─ Shows: Top 5 orgs bar chart (from topOrgs state)
   │
   ├─ CENTER COLUMN (flex-1)
   │  ├─ Overlay Stats (absolute positioned)
   │  │  ├─ Top-Left: <OverlayMetric> (Drones Online)
   │  │  └─ Top-Right: Alarms Panel (detailed breakdown)
   │  │
   │  ├─ <Globe>
   │  │  └─ Props: sites (all site locations)
   │  │     └─ Renders: 3D globe with markers
   │  │
   │  └─ <ChartsSection>
   │     └─ Props: missionData, flightHourData (from trendData)
   │        └─ Renders: 2 line charts (missions & hours)
   │
   └─ RIGHT COLUMN (360px)
      ├─ Feed Header
      │  └─ Shows: "Data Stream" + current time
      │
      ├─ <EventFeed>
      │  └─ Props: events, alarms
      │     ├─ Combines events & alarms
      │     ├─ Sorts by timestamp
      │     ├─ Filter buttons (All/Events/Alarms)
      │     └─ Renders: <EventCard> or <AlarmCard>
      │
      └─ System Health Footer
         └─ Shows: Service status (from services state)
```

---

## 🔁 Polling Strategy

### Refresh Intervals

| Data Source | Function | Interval | View/Table | Reason |
|-------------|----------|----------|------------|--------|
| Sites | `loadSites()` | 30s | `v_live_dashboard_sites` | Real-time locations |
| Metrics | `loadMetrics()` | 30s | `v_live_dashboard_metrics` | Dashboard stats |
| Events | `loadEvents()` | 30s | `v_live_dashboard_events` | Recent activities |
| Alarms | `loadAlarms()` | 30s | `v_live_dashboard_alarms` | Critical alerts |
| Trends | `loadTrends()` | 60s | `v_live_missions_per_hour`<br>`v_live_flight_hours` | Less frequent changes |
| Top Orgs | `loadTopOrgs()` | 60s | `v_live_top_orgs_by_flights` | Weekly data |
| Health | Socket | Real-time | Mock service | System status |

### Code Implementation

```typescript
// App.tsx - useEffect with polling
useEffect(() => {
  // Initial load
  loadAlarms();
  
  // Set up interval for continuous updates
  const alarmsInterval = setInterval(loadAlarms, 30000); // 30s
  
  // Cleanup on unmount
  return () => clearInterval(alarmsInterval);
}, []);
```

---

## 📊 Data Transformation Pipeline

### Example: Alarms Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│  Stage 1: Database (Supabase View)                          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ v_live_dashboard_alarms                               │  │
│  │ {                                                     │  │
│  │   alarm_id: "696b61f220b2706818e509f6",             │  │
│  │   alarm_source: "integration",                       │  │
│  │   region: "us",                                      │  │
│  │   created_at: "2026-01-17T10:18:26.924Z",          │  │
│  │   severity: 2,                                       │  │
│  │   alarm_message: "External Alarm",                  │  │
│  │   alarm_type: "alert",                              │  │
│  │   org_name: "CSX GIS",                              │  │
│  │   acknowledged: null,                               │  │
│  │   site_name: null,                                  │  │
│  │   latitude: 30.3453,                                │  │
│  │   longitude: -81.7006                               │  │
│  │ }                                                     │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  Stage 2: API Layer (api/alarms.ts)                         │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ fetchLiveAlarms()                                     │  │
│  │ • Queries Supabase                                    │  │
│  │ • Returns raw data                                    │  │
│  │ • Logs count and sample                              │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  Stage 3: State Management (App.tsx)                        │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ loadAlarms()                                          │  │
│  │ • Calls fetchLiveAlarms()                            │  │
│  │ • Transforms to AlarmEvent format:                   │  │
│  │   {                                                   │  │
│  │     id: alarm.alarm_id,                              │  │
│  │     source: alarm.alarm_source,                      │  │
│  │     severity: alarm.severity,                        │  │
│  │     message: alarm.alarm_message,                    │  │
│  │     type: alarm.alarm_type,                          │  │
│  │     siteName: alarm.site_name,                       │  │
│  │     organizationName: alarm.org_name,                │  │
│  │     timestamp: new Date(alarm.created_at),           │  │
│  │     acknowledged: alarm.acknowledged,                │  │
│  │     icon: severity === 3 ? '🚨' : '⚠️'              │  │
│  │   }                                                   │  │
│  │ • Calls setAlarms(formattedAlarms)                   │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  Stage 4: React State                                       │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ const [alarms, setAlarms] = useState<AlarmEvent[]>([])│  │
│  │                                                        │  │
│  │ State updated → triggers re-render                    │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  Stage 5: UI Components                                     │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Multiple components read alarms state:                │  │
│  │                                                        │  │
│  │ 1. Globe Overlay Panel:                              │  │
│  │    • alarms.length → "134 Alarms"                    │  │
│  │    • alarms.filter(a => a.severity === 3)           │  │
│  │    • Group by organization                           │  │
│  │                                                        │  │
│  │ 2. EventFeed:                                        │  │
│  │    • Maps over alarms                                │  │
│  │    • Renders <AlarmCard> for each                   │  │
│  │    • Shows org name, severity, timestamp            │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🌐 API Layer Structure

```
/flytbase-live-dashboard/api/
│
├── alarms.ts
│   ├─ fetchLiveAlarms(limit?: number): Promise<AlarmNotification[]>
│   │  └─ Queries: v_live_dashboard_alarms
│   │     Returns: All alarms or limited subset
│   │
│   └─ getActiveAlarmCount(): Promise<{total, critical, warning, unacknowledged}>
│      └─ Queries: v_live_dashboard_alarms (count only)
│         Returns: Aggregate counts
│
├── trends.ts
│   ├─ fetchLiveTrends(): Promise<{missions: TrendData[], hours: TrendData[]}>
│   │  └─ Queries: v_live_missions_per_hour + v_live_flight_hours
│   │     Returns: 24 hours of trend data
│   │
│   ├─ fetchDashboardMetrics(): Promise<DashboardMetrics>
│   │  └─ Queries: v_live_dashboard_metrics (single row)
│   │     Returns: {activeMissions, dronesOnline, flightHoursToday, ...}
│   │
│   ├─ fetchDashboardEvents(): Promise<DashboardEvent[]>
│   │  └─ Queries: v_live_dashboard_events
│   │     Returns: Recent mission events (no limit now)
│   │
│   └─ fetchTopOrganizations(): Promise<TopOrganization[]>
│      └─ Queries: v_live_top_orgs_by_flights (limit 5)
│         Returns: Top 5 orgs by flight count
│
└── sites.ts
    └─ fetchSiteLocations(): Promise<SiteLocation[]>
       └─ Queries: v_live_dashboard_sites
          Returns: All sites with lat/lng, active status, device count

Each API function:
1. Creates Supabase client
2. Builds query with .from().select()
3. Applies filters/limits if needed
4. Logs results to console
5. Transforms data to TypeScript types
6. Returns typed data
```

---

## 🔌 Environment Configuration

```
┌─────────────────────────────────────────────────────────────┐
│  .env.local (at flytbase-live-dashboard/.env.local)         │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ VITE_SUPABASE_URL=https://fpxerkvwlmulwebftryw...     │  │
│  │ VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR...   │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  Vite loads environment variables at build time             │
│  Available as: import.meta.env.VITE_*                       │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  Each API file imports and uses:                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ const supabaseUrl = import.meta.env.VITE_SUPABASE_URL │  │
│  │ const supabaseKey = import.meta.env.VITE_SUPABASE_... │  │
│  │                                                        │  │
│  │ const supabase = createClient(supabaseUrl, supabaseKey)│  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

**Important**: Restart dev server after changing `.env.local`!

---

## 🎯 Performance Optimizations

### 1. Polling Strategy
- **Fast updates (30s)**: Critical data (alarms, events, sites)
- **Slower updates (60s)**: Less dynamic data (trends, top orgs)
- **Reduces**: Database load and network traffic

### 2. View Pre-aggregation
- Views pre-calculate complex joins
- No real-time computation in browser
- Database does heavy lifting

### 3. React State Management
- Single source of truth per data type
- React auto-batches state updates
- Only affected components re-render

### 4. Supabase Views
- **Pros**: Pre-computed, indexed, fast queries
- **Cons**: Not real-time (polling required)
- **Alternative**: Supabase Realtime subscriptions (future enhancement)

---

## 🚀 Future Enhancements

### 1. Real-Time Updates (WebSocket)
```typescript
// Replace polling with Supabase Realtime
const alarmsSubscription = supabase
  .channel('alarms')
  .on('postgres_changes', 
    { event: 'INSERT', schema: 'public', table: 'integration_alarm_logs' },
    (payload) => {
      // Add new alarm to state instantly
      setAlarms(prev => [transformAlarm(payload.new), ...prev]);
    }
  )
  .subscribe();
```

**Benefits**:
- Instant updates (no 30s delay)
- Reduced polling overhead
- Lower database load

### 2. Caching Layer
```typescript
// Add React Query for smart caching
import { useQuery } from '@tanstack/react-query';

const { data: alarms } = useQuery({
  queryKey: ['alarms'],
  queryFn: fetchLiveAlarms,
  refetchInterval: 30000,
  staleTime: 25000
});
```

### 3. Server-Sent Events (SSE)
- One-way stream from server to browser
- More efficient than polling
- Fallback to polling if SSE not supported

---

## 📝 Summary

### Current Architecture (Polling-Based):
✅ **Simple**: Easy to understand and maintain
✅ **Reliable**: Works across all browsers
✅ **Predictable**: Known refresh intervals
⚠️ **Latency**: 30-60 second delay for updates
⚠️ **Load**: Regular polling creates database load

### Data Update Cycle:
```
User opens dashboard
    ↓
React mounts App.tsx
    ↓
useEffect hooks run (initial load)
    ↓
API functions query Supabase views
    ↓
Data transformed and stored in React state
    ↓
UI renders with data
    ↓
⏰ After 30s, setInterval triggers refresh
    ↓
(Repeat forever while dashboard is open)
```

### Key Metrics:
- **Initial Load**: 7 API calls (sites, metrics, events, alarms, trends, top orgs, health)
- **Per Minute**: ~12 API calls (varies by interval)
- **Data Freshness**: 30-60 seconds
- **View Count**: 7 Supabase views
- **Update Strategy**: Polling with setInterval

---

## 🔗 Related Documentation

- [ALARM_DISPLAY_DOCUMENTATION.md](./ALARM_DISPLAY_DOCUMENTATION.md) - How alarms are displayed
- [SUPABASE_DATA_ANALYSIS.md](./SUPABASE_DATA_ANALYSIS.md) - Real data verification
- [SUPABASE_SECURITY_WARNINGS.md](./SUPABASE_SECURITY_WARNINGS.md) - Security advisories
- [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) - How to run the dashboard

---

**Questions or need clarification?** This architecture shows the current polling-based implementation. Let me know if you'd like to explore real-time WebSocket alternatives!
