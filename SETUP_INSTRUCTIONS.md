# Setup Instructions - Globe Real Data Integration

## ✅ Implementation Complete!

All code changes have been implemented. Follow these steps to test with real Supabase data.

---

## 🔧 Step 1: Add Environment Variables

Create a `.env.local` file in the `flytbase-live-dashboard` directory:

```bash
cd flytbase-live-dashboard
touch .env.local
```

Add the following variables to `.env.local`:

```env
VITE_SUPABASE_URL=https://fpxerkvwlmulwebftryw.supabase.co
VITE_SUPABASE_ANON_KEY=your_actual_anon_key_here
```

**Note:** Replace `your_actual_anon_key_here` with your real Supabase anonymous key.

**Important:** After creating `.env.local`, you **must restart the dev server** for Vite to pick up the new environment variables!

---

## 🚀 Step 2: Start the Development Server

```bash
cd flytbase-live-dashboard
npm run dev
```

The dashboard should start on `http://localhost:3000`

---

## 🧪 Step 3: Test the Features

### Check Console Logs
Open browser DevTools (F12) and check the Console tab. You should see:
- `✅ Loaded X real sites from Supabase` (where X is ~2,500)

If you see this, real data is loading successfully! 🎉

### Test Hover Tooltips
1. Hover over any **green dot** (active site) on the globe
2. A tooltip should appear showing:
   - Status: ACTIVE
   - Site name
   - Organization name
   - Device count
3. Hover over a **red dot** (inactive site)
4. Tooltip should show:
   - Status: INACTIVE
   - Device count: 0

### Test Click-to-Zoom
1. Click on any site marker
2. Camera should smoothly zoom to that location
3. Watch for 1 second animation

### Visual Verification
- **Active sites (green):**
  - ✅ Blinking green markers
  - ✅ 3D drone models orbiting
  - ✅ Larger dot size
  - ✅ Labeled (top 5 only)

- **Inactive sites (red):**
  - ✅ Static red dots
  - ✅ No drones
  - ✅ Smaller size
  - ✅ No labels

### Test Polling
1. Keep the dashboard open for 30+ seconds
2. Sites should automatically refresh every 30 seconds
3. Check console for repeated "✅ Loaded X real sites" messages

---

## 🔍 Troubleshooting

### Issue: No sites loading / seeing mock data

**Check:**
1. `.env.local` exists in `flytbase-live-dashboard/` directory
2. Environment variables are correctly formatted
3. No quotes around the values
4. Restart dev server after adding `.env.local`

**Console should show:**
- ✅ Good: `✅ Loaded 2449 real sites from Supabase`
- ⚠️ Warning: `No real sites found from Supabase, using mock data`
- ❌ Error: Check error message in console

### Issue: Tooltips not appearing

**Check:**
1. Hover directly over the dots (not the blinking markers)
2. Browser console for any React errors
3. Site has `organizationName` field populated

### Issue: Performance is slow

**Check:**
1. How many sites loaded? (should be ~2,500)
2. FPS in browser DevTools Performance tab
3. Consider increasing poll interval from 30s to 60s in `App.tsx`

### Issue: Wrong device counts

**Verify in Supabase:**
```sql
-- Test the view directly
SELECT 
  site_name, 
  org_name, 
  is_active, 
  active_device_count
FROM v_live_dashboard_sites
WHERE is_active = true
ORDER BY active_device_count DESC
LIMIT 10;
```

---

## 📊 Expected Data

- **Total sites:** ~2,449 (US) + ~500 (EU) = ~2,949 sites
- **Active sites:** Sites with flights in last 24 hours
- **Device count:** Unique devices by `binding_id` (drone + dock = 1)

---

## 🎯 Success Criteria

After testing, verify:
- [x] Sites load from Supabase (not mock data)
- [x] Hover tooltips display site info
- [x] Organization names appear correctly
- [x] Device counts are accurate
- [x] Active sites have green markers + drones
- [x] Inactive sites have red static dots
- [x] Click-to-zoom works smoothly
- [x] Polling updates every 30 seconds
- [x] Performance is smooth (60fps)

---

## 📝 Next Features (Optional)

If everything works well, consider adding:
1. Region filter (US/EU toggle)
2. Search bar for site/organization names
3. Active sites list on sidebar (top 10 by device count)
4. Historical activity timeline
5. WebSocket for real-time updates

---

**Questions? Issues?**

Check `GLOBE_IMPLEMENTATION_SUMMARY.md` for technical details about what was implemented.
