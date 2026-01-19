# Industry Mapping Implementation Plan
**Date**: January 19, 2026
**Goal**: Filter dashboard to show only 179 mapped organizations and display industry names instead of real organization names

---

## 📋 Overview

### Current State:
- Dashboard shows **ALL organizations** from Supabase (500+ organizations)
- Organization **real names** are displayed everywhere
- No filtering applied to views

### Target State:
- Dashboard shows **ONLY 179 mapped organizations**
- Display **industry names** instead of real organization names
- Filter applied at **database view level** for performance
- Privacy-preserving display for video walls

---

## 🎯 Implementation Strategy

### Two-Tier Approach:

1. **Database Layer (Supabase)** - Filter at source
2. **Application Layer (Frontend)** - Display industry names

---

## 📊 PART 1: Database Layer Changes

### Views to Update:

All Supabase views need to be updated to filter organizations. Here are the views:

#### **View 1: `v_live_dashboard_sites`**
**Purpose**: Shows active sites on the globe
**Current**: Returns all sites from all organizations
**Change Needed**: Add WHERE clause to filter by 179 organization names

```sql
-- Add this WHERE clause:
WHERE org_name IN (
  'Italian Railway', 'Security CY', 'MSSSecurity', ...[all 179 orgs]
)
```

**Impact**: Globe will only show sites from mapped 179 organizations

---

#### **View 2: `v_live_dashboard_metrics`**
**Purpose**: Top metrics (missions, drones online, customers, etc.)
**Current**: Aggregates from all organizations
**Change Needed**: Filter organization counts to only include 179 mapped orgs

```sql
-- Update the total_customers subquery:
WHERE organizations.name IN (...179 org list...)
```

**Impact**: Customer count will show 179 (or active subset)

---

#### **View 3: `v_live_dashboard_events`**
**Purpose**: Mission completed events in right panel
**Current**: Shows events from all organizations
**Change Needed**: Filter to only show events from 179 mapped organizations

```sql
-- Add WHERE clause on organization join:
WHERE o.name IN (...179 org list...)
```

**Impact**: Event feed will only show events from mapped organizations

---

#### **View 4: `v_live_missions_per_hour`**
**Purpose**: Missions trend chart (last 24h)
**Current**: Counts all flights
**Change Needed**: Join with organizations table and filter

```sql
-- Join with organizations table:
INNER JOIN organizations o ON f.organization_id = o._id
WHERE o.name IN (...179 org list...)
```

**Impact**: Trend chart will only count missions from mapped organizations

---

#### **View 5: `v_live_flight_hours`**
**Purpose**: Flight hours trend (last 24h)
**Current**: Sums flight hours from all organizations
**Change Needed**: Join with organizations and filter

```sql
-- Similar join and filter as missions view
```

**Impact**: Flight hours chart will only show data from mapped organizations

---

#### **View 6: `v_live_top_orgs_by_flights`** (if exists)
**Purpose**: Top 5 organizations bar chart
**Current**: Shows top organizations by flight count
**Change Needed**: Filter to only include 179 mapped organizations

```sql
-- Add WHERE clause:
WHERE org_name IN (...179 org list...)
```

**Impact**: Bar chart will only rank the mapped 179 organizations

---

### 🔧 Implementation Options for Database Filtering:

#### **Option A: Hardcode Organization List in Views (Simple)**
**Pros:**
- ✅ Simple one-time update
- ✅ Fast query performance
- ✅ No additional tables needed

**Cons:**
- ❌ Need to update views if org list changes
- ❌ SQL becomes very long (179 names)

**SQL Example:**
```sql
WHERE org_name IN (
  'Italian Railway',
  'Midfield Group',
  'Security CY',
  -- ... all 179 organizations
)
```

---

#### **Option B: Create Mapping Table (Recommended)**
**Pros:**
- ✅ Easier to maintain
- ✅ Can update mapping without changing views
- ✅ Cleaner SQL
- ✅ Can store industry names in database

**Cons:**
- ❌ Need to create and populate new table
- ❌ Slightly more complex queries (JOIN)

**Implementation Steps:**

1. **Create mapping table:**
```sql
CREATE TABLE public.org_industry_mapping (
  id SERIAL PRIMARY KEY,
  organization_name VARCHAR(255) UNIQUE NOT NULL,
  industry_category VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_org_name ON org_industry_mapping(organization_name);
```

2. **Populate with 179 organizations:**
```sql
INSERT INTO public.org_industry_mapping (organization_name, industry_category)
VALUES
  ('Italian Railway', 'Railway Transportation'),
  ('Midfield Group', 'Commercial Operations'),
  ('Security CY', 'Security & Surveillance'),
  -- ... all 179 rows from JSON mapping
;
```

3. **Update views to use mapping table:**
```sql
-- Example for v_live_dashboard_sites:
CREATE OR REPLACE VIEW v_live_dashboard_sites AS
SELECT s.*, o.name as org_name, ...
FROM sites s
INNER JOIN organizations o ON s.organization_id = o._id
-- Filter: Only organizations in mapping table
INNER JOIN org_industry_mapping m ON o.name = m.organization_name
WHERE m.is_active = true
  AND s.is_active = true
  ...
```

---

#### **Option C: Use PostgreSQL Array (Middle Ground)**
**Pros:**
- ✅ No new table needed
- ✅ Easier to maintain than hardcoded list
- ✅ Fast lookup with ANY clause

**Cons:**
- ❌ Still need to update views to change list

**Implementation:**
```sql
-- Create a function that returns the allowed org list:
CREATE OR REPLACE FUNCTION get_mapped_organizations()
RETURNS TEXT[] AS $$
BEGIN
  RETURN ARRAY[
    'Italian Railway',
    'Midfield Group',
    -- ... all 179 orgs
  ];
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Use in views:
WHERE org_name = ANY(get_mapped_organizations())
```

---

### 🏆 **Recommended Approach: Option B (Mapping Table)**

**Why?**
- Most flexible for future changes
- Can store industry names in database
- Clean, maintainable SQL
- Easy to add/remove organizations
- Can add metadata (active status, notes, etc.)

---

## 🎨 PART 2: Application Layer Changes

### Components That Display Organization Names:

#### **1. Globe Component** (`components/Globe/Globe.tsx`)
**Current**: Shows real organization name in hover tooltip
**Change**: Replace with industry name

```typescript
// Before:
tooltip: `${site.organizationName} - ${site.name}`

// After:
tooltip: `${getIndustryName(site.organizationName)} - ${site.name}`
```

---

#### **2. Event Feed** (`components/EventFeed/EventFeed.tsx`)
**Current**: Shows real organization name for each event
**Change**: Replace with industry name

```typescript
// Before:
<span>{event.organizationName}</span>

// After:
<span>{getIndustryName(event.organizationName)}</span>
```

---

#### **3. Top Organizations Chart** (`components/Charts/TopOrgsBarChart.tsx`)
**Current**: Shows real organization names on Y-axis
**Change**: Replace with industry names

```typescript
// Before:
data: topOrgs.map(org => org.organization_name)

// After:
data: topOrgs.map(org => getIndustryName(org.organization_name))
```

---

#### **4. Active Sites List** (`components/Sidebar/ActiveSites.tsx`)
**Current**: May show organization names
**Change**: Replace with industry names if displayed

---

### 🛠️ Industry Mapper Utility

Create a utility file: `utils/industryMapper.ts`

```typescript
// Import the mapping from JSON
import orgIndustryMapping from '../org-industry-mapping.json';

/**
 * Maps organization name to industry category
 * @param orgName - Real organization name
 * @returns Industry category name
 */
export function getIndustryName(orgName: string | null | undefined): string {
  if (!orgName) return 'Unknown Industry';
  
  const mapping = orgIndustryMapping.organizationIndustryMap;
  return mapping[orgName] || 'Commercial Operations';
}

/**
 * Maps organization name to industry with optional ID suffix
 * Useful for distinguishing multiple orgs in same industry
 */
export function getIndustryWithId(
  orgName: string | null | undefined,
  showId: boolean = false
): string {
  const industry = getIndustryName(orgName);
  
  if (showId && orgName) {
    // Generate a consistent hash-based ID
    const hash = orgName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const id = `ORG-${(hash % 9000 + 1000)}`;
    return `${industry} (${id})`;
  }
  
  return industry;
}

/**
 * Check if organization is in the mapped list
 */
export function isOrganizationMapped(orgName: string): boolean {
  const mapping = orgIndustryMapping.organizationIndustryMap;
  return orgName in mapping;
}

/**
 * Get all mapped organization names
 */
export function getMappedOrganizations(): string[] {
  return Object.keys(orgIndustryMapping.organizationIndustryMap);
}

/**
 * Get count of organizations by industry
 */
export function getOrganizationCountByIndustry(industry: string): number {
  const mapping = orgIndustryMapping.organizationIndustryMap;
  return Object.values(mapping).filter(ind => ind === industry).length;
}
```

---

## 📝 Implementation Steps (Detailed)

### Phase 1: Database Layer (Estimated: 2-3 hours)

#### **Step 1.1: Create Mapping Table**
```sql
-- File: supabase/migrations/create_org_industry_mapping_table.sql

CREATE TABLE public.org_industry_mapping (
  id SERIAL PRIMARY KEY,
  organization_name VARCHAR(255) UNIQUE NOT NULL,
  industry_category VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_org_name_active 
  ON org_industry_mapping(organization_name) 
  WHERE is_active = true;

COMMENT ON TABLE public.org_industry_mapping IS 
'Maps organization names to industry categories for privacy-preserving display';
```

#### **Step 1.2: Populate Mapping Table**
```sql
-- File: supabase/migrations/populate_org_industry_mapping.sql

INSERT INTO public.org_industry_mapping (organization_name, industry_category)
VALUES
  ('Italian Railway', 'Railway Transportation'),
  ('Midfield Group', 'Commercial Operations'),
  ('Security CY', 'Security & Surveillance'),
  -- ... [Insert all 179 organizations from JSON]
  ('CCD', 'Commercial Operations')
ON CONFLICT (organization_name) DO NOTHING;
```

#### **Step 1.3: Update v_live_dashboard_sites View**
```sql
-- File: supabase/migrations/update_views_with_org_filtering.sql

CREATE OR REPLACE VIEW public.v_live_dashboard_sites AS
SELECT 
  s._id as site_id,
  s.site_name,
  s.latitude,
  s.longitude,
  o.name as org_name,
  s.is_active,
  s.active_device_count,
  'us' as region
FROM (
  -- US sites
  SELECT 
    s._id,
    s.site_name,
    (s.geo_location->>'latitude')::numeric as latitude,
    (s.geo_location->>'longitude')::numeric as longitude,
    s.organization_id,
    CASE 
      WHEN COUNT(d._id) FILTER (WHERE d.is_online = true) > 0 THEN true
      ELSE false
    END as is_active,
    COUNT(d._id) FILTER (WHERE d.is_online = true) as active_device_count
  FROM mongo_us_prod_flyt_now_auto.sites s
  LEFT JOIN mongo_us_prod_flyt_now_auto.devices d 
    ON d.site_id = s._id
    AND COALESCE(d._fivetran_deleted, false) = false
  WHERE s.geo_location IS NOT NULL
    AND s.geo_location->>'latitude' IS NOT NULL
    AND s.geo_location->>'longitude' IS NOT NULL
    AND COALESCE(s._fivetran_deleted, false) = false
  GROUP BY s._id, s.site_name, s.geo_location, s.organization_id
  
  UNION ALL
  
  -- EU sites (similar structure)
  ...
) s
INNER JOIN (
  SELECT _id, name FROM mongo_us_prod_flyt_now_auto.organizations
  WHERE COALESCE(_fivetran_deleted, false) = false
  UNION
  SELECT _id, name FROM mongo_eu_prod_flyt_now_auto.organizations
  WHERE COALESCE(_fivetran_deleted, false) = false
) o ON s.organization_id = o._id
-- ✅ KEY CHANGE: Filter by mapped organizations only
INNER JOIN public.org_industry_mapping m 
  ON o.name = m.organization_name
  AND m.is_active = true
ORDER BY s.is_active DESC, s.active_device_count DESC;
```

#### **Step 1.4: Update Other Views**
Apply similar filtering to:
- `v_live_dashboard_events`
- `v_live_missions_per_hour`
- `v_live_flight_hours`
- `v_live_top_orgs_by_flights`
- `v_live_dashboard_metrics`

---

### Phase 2: Application Layer (Estimated: 1-2 hours)

#### **Step 2.1: Create Industry Mapper Utility**
```bash
# Create file: flytbase-live-dashboard/utils/industryMapper.ts
# (Content provided above)
```

#### **Step 2.2: Update Globe Component**
```typescript
// File: components/Globe/Globe.tsx

import { getIndustryName } from '../../utils/industryMapper';

// Update tooltip (around line 300+):
.label((site: any) => `
  <div style="...">
    <strong>${getIndustryName(site.organizationName)}</strong><br/>
    ${site.name}<br/>
    ${site.activeDrones} drones active
  </div>
`)
```

#### **Step 2.3: Update Event Feed**
```typescript
// File: components/EventFeed/EventFeed.tsx

import { getIndustryName } from '../../utils/industryMapper';

// Update display (around line 110+):
{event.organizationName && (
  <span className="text-emerald-400 text-xs">
    {getIndustryName(event.organizationName)}
  </span>
)}
```

#### **Step 2.4: Update Top Organizations Chart**
```typescript
// File: components/Charts/TopOrgsBarChart.tsx

import { getIndustryName } from '../../utils/industryMapper';

// Update chart data:
labels: topOrgs.map(org => getIndustryName(org.organization_name)),
```

#### **Step 2.5: Update Active Sites Component** (if needed)
```typescript
// File: components/Sidebar/ActiveSites.tsx
// Apply getIndustryName() wherever organization names are displayed
```

---

### Phase 3: Testing & Validation (Estimated: 1 hour)

#### **Test Checklist:**

- [ ] **Database Tests:**
  - [ ] Mapping table has all 179 organizations
  - [ ] All views return only filtered data
  - [ ] View performance is acceptable (< 500ms query time)
  - [ ] Total customer count shows ≤ 179

- [ ] **Frontend Tests:**
  - [ ] Globe tooltips show industry names
  - [ ] Event feed shows industry names
  - [ ] Top orgs chart shows industry names
  - [ ] No "undefined" or "null" industry names displayed
  - [ ] Industry names are readable and make sense

- [ ] **Data Validation:**
  - [ ] Missions count matches filtered data
  - [ ] Drones online count matches filtered data
  - [ ] Events are from mapped organizations only
  - [ ] No data from unmapped organizations appears

---

## 🚀 Deployment Steps

### Step 1: Backup Current Database
```bash
# Use Supabase dashboard or CLI
supabase db dump > backup_before_filtering.sql
```

### Step 2: Apply Database Migrations
```sql
-- Run migrations in order:
1. create_org_industry_mapping_table.sql
2. populate_org_industry_mapping.sql
3. update_views_with_org_filtering.sql
```

### Step 3: Deploy Frontend Changes
```bash
cd flytbase-live-dashboard
npm run build
# Deploy to your hosting platform
```

### Step 4: Verify in Production
- Check that only 179 orgs appear
- Verify industry names display correctly
- Monitor performance

---

## 📊 Expected Impact

### Data Volume Reduction:
| Metric | Before | After | Reduction |
|--------|--------|-------|-----------|
| Organizations | 500+ | 179 | ~65% |
| Sites | 1000+ | ~300-400 | ~60-70% |
| Events (24h) | 500+ | ~180-250 | ~50-65% |
| Database Load | High | Medium | ~50% |

### Performance Improvements:
- ✅ Faster view queries (less data to scan)
- ✅ Reduced network payload
- ✅ Faster frontend rendering
- ✅ Lower database CPU usage

### Privacy Benefits:
- ✅ Real organization names hidden
- ✅ Industry context preserved
- ✅ Video wall ready
- ✅ Client confidentiality protected

---

## 🔄 Maintenance

### Adding New Organizations:
```sql
-- Add to mapping table:
INSERT INTO public.org_industry_mapping (organization_name, industry_category)
VALUES ('New Org Name', 'Industry Category');
```

### Removing Organizations:
```sql
-- Soft delete (recommended):
UPDATE public.org_industry_mapping
SET is_active = false
WHERE organization_name = 'Org to Remove';

-- Hard delete:
DELETE FROM public.org_industry_mapping
WHERE organization_name = 'Org to Remove';
```

### Updating Industry Categories:
```sql
UPDATE public.org_industry_mapping
SET industry_category = 'New Industry Name'
WHERE organization_name = 'Org Name';
```

---

## ⚠️ Risks & Mitigation

### Risk 1: Data Loss
**Risk**: Filtering might exclude valid data
**Mitigation**: 
- Backup database before changes
- Test on staging first
- Keep backup of unmapped data

### Risk 2: Performance Degradation
**Risk**: JOINs with mapping table might slow queries
**Mitigation**:
- Add indexes on mapping table
- Monitor query performance
- Use EXPLAIN ANALYZE to optimize

### Risk 3: Inconsistent Industry Names
**Risk**: Same org might map to different industries
**Mitigation**:
- Use UNIQUE constraint on organization_name
- Validate mapping data before insert
- Regular audits of mapping table

### Risk 4: Missing Organizations
**Risk**: New orgs won't appear until added to mapping
**Mitigation**:
- Regular review of unmapped orgs
- Alert system for new organizations
- Clear process for adding to mapping

---

## 📈 Success Metrics

After implementation, measure:
- [ ] Dashboard shows ≤ 179 unique organizations
- [ ] 100% of displayed org names are industries
- [ ] View query time < 500ms
- [ ] Zero "Unknown Industry" labels (except for null org names)
- [ ] User feedback positive (for video wall display)

---

## 🎯 Summary

### What Changes:
1. **Database**: Filter all views to include only 179 mapped organizations
2. **Frontend**: Replace organization names with industry categories
3. **Privacy**: Real names hidden, industries shown

### What Stays Same:
1. **Data accuracy**: Same underlying data, just filtered
2. **User experience**: Dashboard looks identical, just different labels
3. **Performance**: Should be equal or better

### Timeline:
- **Database changes**: 2-3 hours
- **Frontend changes**: 1-2 hours
- **Testing**: 1 hour
- **Total**: 4-6 hours of development work

---

**Ready to proceed with implementation when you approve this plan!** ✅
