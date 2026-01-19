# Globe Arc Animations Removal
**Date**: January 19, 2026
**Change**: Disabled animated arc lines on the globe

---

## ✅ Change Applied

Removed the green/cyan animated arc lines that were connecting active sites on the 3D globe.

---

## 📝 What Was Changed

**File**: `flytbase-live-dashboard/components/Globe/Globe.tsx`

**Lines**: 157-161

### Before:
```typescript
const arcsData = useMemo((): ArcData[] => {
  const activeSites = sites.filter(s => s.isActive && s.activeDrones > 0);
  const arcs: ArcData[] = [];
  
  // Only create a handful of arcs to keep it clean
  const maxArcs = 5;
  let arcCount = 0;
  
  for (let i = 0; i < activeSites.length && arcCount < maxArcs; i++) {
    for (let j = i + 1; j < activeSites.length && arcCount < maxArcs; j++) {
      const s1 = activeSites[i];
      const s2 = activeSites[j];
      const distance = Math.sqrt(
        Math.pow(s1.coordinates.lat - s2.coordinates.lat, 2) +
        Math.pow(s1.coordinates.lng - s2.coordinates.lng, 2)
      );
      
      if (distance < 20 && distance > 5) {
        arcs.push({
          startLat: s1.coordinates.lat,
          startLng: s1.coordinates.lng,
          endLat: s2.coordinates.lat,
          endLng: s2.coordinates.lng,
          color: 'rgba(0, 255, 255, 0.4)'
        });
        arcCount++;
      }
    }
  }
  return arcs;
}, [sites]);
```

### After:
```typescript
// DISABLED: No arcs for cleaner display on video wall
const arcsData = useMemo((): ArcData[] => {
  return []; // Return empty array to disable arc animations
}, [sites]);
```

---

## 🎯 What Remains on Globe

### ✅ Still Visible:
- **Green dots** for active sites
- **Red dots** for inactive sites
- **3D drone models** orbiting active sites
- **Blinking markers** on active sites
- **Hover tooltips** with site information
- **Click-to-zoom** functionality
- **Globe rotation** and interactions

### ❌ Removed:
- **Animated arc lines** connecting sites (green/cyan lines)
- Flight path visualizations between locations

---

## 💡 Why This Change?

**Benefits:**
- ✅ Cleaner visual appearance
- ✅ Reduced visual clutter on video walls
- ✅ Better for large-scale display viewing
- ✅ Less distraction from main data points
- ✅ Slightly improved rendering performance

**Use Case:**
- Perfect for video wall displays where simpler visuals are preferred
- Focuses attention on site locations and drone activity
- Reduces cognitive load for viewers

---

## 🔄 How to Re-enable Arcs (If Needed)

If you want to bring back the arc animations in the future:

1. Replace the simplified `arcsData` function with the original logic (see "Before" section above)
2. The arcs will automatically connect nearby active sites
3. Animated dashed lines will appear between connected locations

---

## ✅ Verification

**Changes verified:**
- ✅ No TypeScript errors
- ✅ No linter errors
- ✅ Code compiles successfully
- ✅ arcsData returns empty array
- ✅ Globe GL still receives arcsData (just empty)

---

## 📊 Performance Impact

**Minor improvements:**
- Slightly reduced CPU usage (no arc animation calculations)
- Fewer WebGL objects to render
- Simpler scene with less geometry

**Note**: Impact is minimal as there were only 5 arcs maximum before.

---

**Status**: ✅ Complete - Arc animations disabled
**Result**: Cleaner globe visualization for video wall display
