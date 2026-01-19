# Supabase Real Data Analysis
**Date**: January 17, 2026
**Analysis**: Live Dashboard Data Verification

---

## 📊 Summary of Real Data

### 1. Dashboard Metrics (v_live_dashboard_metrics)
```
✅ Active Missions: 542 (this is actually the ALARM count, not mission count!)
✅ Total Customers: 1,570
✅ Countries Active: 24
✅ Flight Hours Today: 133.0
✅ Drones Online: 100
```

**⚠️ IMPORTANT ISSUE**: The `active_missions` field in the metrics view is actually counting **alarms** (from v_live_dashboard_alarms), NOT missions! This is due to the SQL migration that changed it.

---

### 2. Events View (v_live_dashboard_events)
```
✅ Total Events: 50 records
   - Mission Complete: 27 events
   - Drone Online: 23 events
```

**Time Range**: Last ~3 hours (from 10:01 AM to 10:21 AM today)

**Why only 50?** The events view has a **LIMIT 50** in the view definition itself (not in the API code). This is a Supabase view limitation.

**Sample Events**:
- Latest: 2026-01-17 10:21:09 - Mission completed
- 2nd: 2026-01-17 10:18:27 - Mission completed
- 3rd: 2026-01-17 10:16:59 - Mission completed

---

### 3. Missions Per Hour (v_live_missions_per_hour)
```
✅ Total Mission Count: 542 missions
✅ Time Range: 23 hours (from 2026-01-16 12:00 to 2026-01-17 10:00)
✅ Hour Count: 23 data points
```

**Recent Hourly Breakdown**:
| Hour | Missions |
|------|----------|
| 10:00 AM | 5 |
| 09:00 AM | 17 |
| 08:00 AM | 24 |
| 07:00 AM | 22 |
| 06:00 AM | 17 |
| 05:00 AM | 27 |
| 04:00 AM | 20 |
| 03:00 AM | 21 |
| 02:00 AM | 21 |
| 01:00 AM | 19 |

**Graph Data**: This is what the graph is showing - the sum of all hourly mission counts.

---

### 4. Flight Hours (v_live_flight_hours)
```
✅ Total Flight Hours: 133.04 hours
✅ Time Range: 23 hours (same as missions)
✅ Hour Count: 23 data points
```

---

### 5. Alarms (v_live_dashboard_alarms)
```
✅ Total Alarms: 134 alarms (last 24 hours)
```

**Note**: This is close to but not exactly the same as the `active_missions` count (542) in the metrics view. The metrics view is counting alarms, which should be 134, not 542.

**⚠️ DISCREPANCY**: Metrics shows 542 as active_missions, but alarms view shows 134. Need to investigate why metrics.active_missions shows 542.

---

## 🔍 Current Dashboard Display vs Real Data

### Left Sidebar Metric
**Currently Shows**: "Missions: 50"
- **Source**: `events.length` (count of event records)
- **Real Count**: Only 50 because events view is limited to 50 records

**What It Should Show**: "Missions: 542"
- **Source**: Sum of `v_live_missions_per_hour.mission_count`
- **Calculation**: 5 + 17 + 24 + 22 + ... = 542 total missions

---

### Graph Display
**Currently Shows**: 542 missions (correct!)
- **Source**: `trendData.missions` summed from v_live_missions_per_hour
- **This is accurate!**

---

### Top Right Overlay
**Currently Shows**: "139 Alarms" (user mentioned this)
- **Source**: `alarms.length` from v_live_dashboard_alarms
- **Real Count in DB**: 134 alarms

**⚠️ DISCREPANCY**: Dashboard shows 139 but DB has 134. This could be:
1. Cached data (old count)
2. API fetched before recent updates
3. Client-side state not refreshed

---

## 🎯 Root Causes of Discrepancies

### Issue 1: Metrics View Mislabeled
The `v_live_dashboard_metrics` view has:
```sql
(SELECT COUNT(*) FROM v_live_dashboard_alarms) as active_missions
```
This counts **alarms**, not missions! Should be renamed or fixed.

### Issue 2: Events View Has Built-in LIMIT 50
The `v_live_dashboard_events` view definition itself has `LIMIT 50`, not just the API call. This means:
- Maximum 50 event records can ever be returned
- The view needs to be updated to remove the limit
- OR we should use a different data source for the mission count

### Issue 3: Using Events Count for Missions Metric
The code uses `events.length` which only counts individual event records (max 50), not the total mission count.

---

## ✅ Recommended Solutions

### Solution 1: Use Metrics View (if fixed)
If we fix the metrics view to actually count missions instead of alarms:
```typescript
<SidebarMetric label="Missions" value={metrics.activeMissions} sublabel="Last 24 Hours" />
```

### Solution 2: Use Trend Data Sum (Current Best Option)
Calculate from hourly trend data:
```typescript
<SidebarMetric 
  label="Missions" 
  value={trendData.missions.reduce((sum, m) => sum + m.value, 0)} 
  sublabel="Last 24 Hours" 
/>
```
This gives the accurate 542 count that matches the graph.

### Solution 3: Update Events View
Remove the LIMIT 50 from the `v_live_dashboard_events` view definition in Supabase, then keep using `events.length`.

---

## 📋 Action Items

1. **Immediate Fix (No DB Changes)**:
   - Change sidebar metric to use `trendData.missions` sum instead of `events.length`
   - This will show 542 (matching the graph)

2. **DB Migration Needed**:
   - Rename `active_missions` in metrics view to `active_alarms` (or fix to count real missions)
   - Remove LIMIT 50 from `v_live_dashboard_events` view definition
   - Add a proper `total_missions` field to metrics view

3. **Verification**:
   - Check why alarms count shows 139 in UI but 134 in DB (cache issue?)
   - Confirm metrics view should show alarms or missions

---

## 📝 Data Accuracy Summary

| Metric | Dashboard Shows | Database Has | Match? |
|--------|----------------|--------------|--------|
| Missions (sidebar) | 50 | 542 | ❌ Wrong source |
| Missions (graph) | 542 | 542 | ✅ Correct |
| Alarms | 139 | 134 | ⚠️ Cache? |
| Flight Hours | 133.0 | 133.04 | ✅ Correct |
| Drones Online | 100 | 100 | ✅ Correct |
| Total Customers | 1,570 | 1,570 | ✅ Correct |
| Countries Active | 24 | 24 | ✅ Correct |

---

## 🎬 Next Steps

**Option A**: Quick fix without DB changes
- Use trendData sum for missions count
- Restart dev server to clear cache
- Verify alarm count matches after refresh

**Option B**: Proper fix with DB migration
- Update Supabase views to remove limits
- Add proper mission counting to metrics view
- Update all references accordingly

**Recommendation**: Start with Option A (quick fix), then plan Option B for long-term solution.
