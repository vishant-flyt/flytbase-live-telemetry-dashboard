# Alarm Display Documentation

## Overview
This document outlines how alarms from the Supabase view `v_live_dashboard_alarms` are fetched, processed, and displayed throughout the Live Dashboard.

## Data Flow

### 1. Database Layer (Supabase)
**View**: `v_live_dashboard_alarms`
- **Location**: `/supabase/migrations/update_alarms_view_remove_limit.sql`
- **Purpose**: Retrieves integration alarms from last 24 hours across US and EU regions
- **Filters**: 
  - Only integration alarms (excludes automation and internal)
  - Last 24 hours only
  - Excludes test and archived alarms
  - Excludes deleted records
- **Returns**: All matching alarms (no limit)

### 2. API Layer
**File**: `flytbase-live-dashboard/api/alarms.ts`

**Functions**:
1. `fetchLiveAlarms(limit?: number)`: 
   - Fetches alarms from `v_live_dashboard_alarms` view
   - Optional limit parameter for displaying subset
   - Returns full alarm objects with location and organization data

2. `getActiveAlarmCount()`:
   - Returns aggregate counts (total, critical, warning, unacknowledged)
   - Useful for metrics display

### 3. Application State
**File**: `flytbase-live-dashboard/App.tsx`

**State Management**:
- State: `const [alarms, setAlarms] = useState<AlarmEvent[]>([]);`
- Loading: `loadAlarms()` function fetches and formats data
- Refresh: Auto-refreshes every 30 seconds
- Data transformation: Maps API response to `AlarmEvent` type

**Key Fix Applied**: 
✅ Added `setAlarms(formattedAlarms)` at line 156 to actually update state with fetched data

## Display Locations

### Location 1: Left Sidebar - Alarm Count
**File**: `App.tsx` (lines 193-196)
```typescript
<SidebarMetric 
  label="Alarms Triggered" 
  value={alarms.length} 
  sublabel="Last 24 Hours" 
/>
```
**Display**: Shows total count of alarms from last 24 hours

---

### Location 2: Globe Overlay - Detailed Alarm Panel
**File**: `App.tsx` (lines 224-341)

**Features**:
- **Dynamic styling** based on alarm severity:
  - 🚨 Red background + pulse animation for critical alarms
  - ⚠️ Yellow background for warnings
  - ✅ Green/neutral for no alarms or info only

- **Main Display**:
  - Large count of total alarms
  - Highlight critical alarm count if present
  - Dynamic icon (🚨/⚠️/✅) based on severity

- **Breakdown Section**:
  - Count by severity (Critical/Warning/Info)
  - Unacknowledged alarm count
  - **Top 3 affected organizations** with alarm counts per severity

**Example Output**:
```
🚨 Alarms (24h)
   42 ALARMS
   5 CRITICAL

   🔴 5 Critical  🟡 12 Warning  🔵 25 Info
   17 unacknowledged

   Affected Organizations:
   Acme Corp        2🔴 5🟡 3🔵
   Beta Industries  1🔴 8🟡
   Gamma Solutions  4🟡 7🔵
```

---

### Location 3: Event Feed - Individual Alarm Cards
**File**: `flytbase-live-dashboard/components/EventFeed/EventFeed.tsx`

**Component**: `<AlarmCard>` (lines 50-120)

**Features**:
- **Color-coded borders** based on severity
- **Icon indicators**:
  - Critical (severity=3): Pulsing `<AlertTriangle>` icon
  - Warning (severity=2): Static `<AlertTriangle>` icon
  - Info (severity=1): `<Bell>` or `<Shield>` icon based on type

- **Information displayed**:
  - Alarm message (title)
  - Timestamp (relative: "5m ago", "2h ago")
  - Acknowledged status (checkmark badge)
  - Source + Type (e.g., "INTEGRATION • security")
  - Site name with location pin icon
  - Organization name

- **Filter Options**:
  - All (events + alarms)
  - Events only
  - Alarms only
  - Filter preference saved to localStorage

**Component**: `<EventFeed>` (lines 122-220)
- Combines alarms and events into unified feed
- Sorts by timestamp (newest first)
- Displays active alarm count in header
- Scrollable with fade gradient at bottom

---

## Alarm Metrics Integration

### Metrics View Update
**File**: `/supabase/migrations/update_metrics_view_alarms.sql`

The `v_live_dashboard_metrics` view uses alarm count:
```sql
-- Line 12: Active missions = count of integration alarms
(SELECT COUNT(*) FROM v_live_dashboard_alarms) as active_missions
```

This means:
- "Active Missions" metric = Total integration alarms in last 24h
- Displayed in metrics bar
- Auto-updates with view refresh

---

## Data Refresh Strategy

**Refresh Intervals**:
- Alarms: 30 seconds
- Metrics (includes alarm count): 30 seconds
- Events: 30 seconds
- Sites: 30 seconds

**Implementation**:
```typescript
// Line 161-164 in App.tsx
loadAlarms();
const alarmsInterval = setInterval(loadAlarms, 30000);
return () => clearInterval(alarmsInterval);
```

---

## Type Definitions

**File**: `flytbase-live-dashboard/types.ts`

```typescript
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
```

---

## Testing the Alarm Display

### Verify Alarm Flow:

1. **Check Supabase View**:
   ```sql
   SELECT * FROM v_live_dashboard_alarms LIMIT 5;
   ```

2. **Check API Response**:
   - Open browser console
   - Look for logs: "✅ Loaded X alarms from Supabase"
   - Check sample alarm structure

3. **Check State Update**:
   - Console log: "🎯 App.tsx: Alarms state updated! Current count: X"

4. **Check Display**:
   - Left sidebar shows count
   - Top right shows detailed breakdown
   - Event feed shows individual alarm cards
   - Filter buttons work (All/Events/Alarms)

### Expected Console Logs:
```
🚨 Fetching live alarms from Supabase...
✅ Loaded 42 alarms from Supabase
🔍 Sample alarm: {alarm_id: "...", severity: 3, ...}
📊 Alarms by severity: Critical=5, Warning=12, Info=25
🔄 App.tsx: Starting to load alarms...
📊 App.tsx: Received 42 alarms from API
🎯 App.tsx: Alarms state updated! Current count: 42
```

---

## Summary

✅ **Database**: View correctly filters integration alarms (last 24h)
✅ **API**: Fetch functions work with optional limits
✅ **State**: Fixed bug - alarms now properly set to state
✅ **Display**: 3 locations show alarms with rich UI
✅ **Refresh**: Auto-updates every 30 seconds
✅ **UX**: Color-coded, filterable, with organization breakdown

**Result**: Alarms are now fully integrated and displayed throughout the dashboard with real-time updates from Supabase.
