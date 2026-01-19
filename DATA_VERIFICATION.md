# Live Dashboard Data Verification

**Last Verified:** 2026-01-17 07:00 UTC

## 📊 Supabase Source Data (Ground Truth)

### Missions (v_live_missions_per_hour)
```
Total Data Points: 24 hours
Total Missions: 564
Time Range: 2026-01-16 08:00:00+00 to 2026-01-17 07:00:00+00

Sample Data (Latest 10 hours):
┌──────────────────────┬────────────────┐
│ Hour (UTC)           │ Mission Count  │
├──────────────────────┼────────────────┤
│ 2026-01-17 07:00:00  │      1         │
│ 2026-01-17 06:00:00  │     15         │
│ 2026-01-17 05:00:00  │     27         │
│ 2026-01-17 04:00:00  │     20         │
│ 2026-01-17 03:00:00  │     21         │
│ 2026-01-17 02:00:00  │     21         │
│ 2026-01-17 01:00:00  │     19         │
│ 2026-01-17 00:00:00  │     23         │
│ 2026-01-16 23:00:00  │     25         │
│ 2026-01-16 22:00:00  │     13         │
└──────────────────────┴────────────────┘
```

### Flight Hours (v_live_flight_hours)
```
Total Data Points: 24 hours
Total Flight Hours: 135.72
Time Range: 2026-01-16 08:00:00+00 to 2026-01-17 07:00:00+00

Sample Data (Latest 10 hours):
┌──────────────────────┬────────────────┐
│ Hour (UTC)           │ Flight Hours   │
├──────────────────────┼────────────────┤
│ 2026-01-17 07:00:00  │     0.27       │
│ 2026-01-17 06:00:00  │     3.53       │
│ 2026-01-17 05:00:00  │     6.30       │
│ 2026-01-17 04:00:00  │     4.89       │
│ 2026-01-17 03:00:00  │     5.05       │
│ 2026-01-17 02:00:00  │     4.88       │
│ 2026-01-17 01:00:00  │     4.44       │
│ 2026-01-17 00:00:00  │     5.39       │
│ 2026-01-16 23:00:00  │     6.24       │
│ 2026-01-16 22:00:00  │     3.12       │
└──────────────────────┴────────────────┘
```

## 🎯 Expected UI Display

### Missions Chart
- **Total (Sum):** 564 missions
- **Data Points:** 24 (one per hour)
- **Current Hour:** 1 mission (07:00 UTC)

### Flight Hours Chart
- **Total (Sum):** 135.72 hours
- **Data Points:** 24 (one per hour)
- **Current Hour:** 0.27 hours (07:00 UTC)

## ⚠️ Current Issue

**UI was showing:** 35.7 hours instead of 135.72 hours  
**Discrepancy:** Missing ~100 hours of flight data

**Possible Causes:**
1. Data not being loaded correctly from Supabase
2. `.slice(-24)` might be cutting off data incorrectly
3. Timezone conversion issues
4. Data transformation bug

## ✅ Changes Applied

1. **Enhanced Tooltip Display:**
   - Shows full date (e.g., "Jan 17, 07:00 GMT")
   - Includes timezone information
   - Better formatted values with units

2. **Added Debug Logging:**
   - Logs raw data from Supabase views
   - Shows total calculations
   - Compares against expected values
   - Displays sample data points with timestamps

3. **Data Verification:**
   - Added `.slice(-24)` to ensure only last 24 hours
   - Enhanced timestamp formatting
   - Added comparison checks

## 🧪 To Verify

1. **Check Browser Console:**
   ```
   Look for:
   - "🔍 Raw Data from Supabase:" 
   - "📊 Flight hours stats:"
   - "⚠️ DISCREPANCY CHECK:"
   ```

2. **Hover Over Charts:**
   - Should show date, time, and timezone
   - Values should match Supabase data
   - Format: "Jan 17, 07:00 GMT - 1 flights"

3. **Verify Totals:**
   - Missions: Should be 564
   - Flight Hours: Should be 135.72

## 📝 Next Steps

If discrepancy persists:
1. Check console logs for actual vs expected values
2. Verify timezone handling
3. Check if all 24 data points are being received
4. Investigate data transformation logic
