# Supabase Security Warnings - v_live Views
**Date**: January 17, 2026
**Severity**: ERROR (7 warnings)

---

## 🚨 Critical Security Issues Found

All `v_live` views have been flagged with **SECURITY DEFINER** warnings by Supabase's database linter.

### Affected Views:
1. ✅ `v_live_dashboard_metrics`
2. ✅ `v_live_dashboard_alarms`
3. ✅ `v_live_flight_hours`
4. ✅ `v_live_dashboard_sites`
5. ✅ `v_live_top_orgs_by_flights`
6. ✅ `v_live_dashboard_events`
7. ✅ `v_live_missions_per_hour`

---

## 📋 What is SECURITY DEFINER?

When a view is created with `SECURITY DEFINER`, it:
- **Runs with the permissions of the view creator** (not the querying user)
- **Bypasses Row Level Security (RLS)** policies
- **Can expose sensitive data** to users who shouldn't have access
- **Increases security risk** if the dashboard is public-facing

### Example:
```sql
-- ❌ SECURITY DEFINER view (current state)
CREATE VIEW v_live_dashboard_metrics WITH (security_invoker = false) AS ...

-- ✅ SECURITY INVOKER view (recommended)
CREATE VIEW v_live_dashboard_metrics WITH (security_invoker = true) AS ...
```

---

## 🔍 Why This Happened

These views were likely created without explicitly setting `security_invoker = true`, which means PostgreSQL defaults to `SECURITY DEFINER` behavior in some cases.

The views need to access data from:
- `mongo_us_prod_flyt_now_auto.*` (US region data)
- `mongo_eu_prod_flyt_now_auto.*` (EU region data)
- Other production tables

This cross-schema access might have required elevated permissions, leading to SECURITY DEFINER being set.

---

## ⚠️ Security Implications

### Current Risk Level: **MEDIUM to HIGH**

**If your live dashboard is:**
- ✅ **Internal only** (behind authentication): Lower risk
- ❌ **Public-facing** (accessible by anyone): **HIGH RISK**
- ⚠️ **Multi-tenant** (different user permission levels): **MEDIUM to HIGH RISK**

### Potential Issues:
1. **Data Exposure**: Users can see data they shouldn't have access to
2. **RLS Bypass**: Any RLS policies on underlying tables are ignored
3. **Privilege Escalation**: Users query with creator's permissions
4. **Audit Trail**: Difficult to track who accessed what data

---

## ✅ Solutions

### Option 1: Switch to SECURITY INVOKER (Recommended)

**Pros:**
- Enforces user-level permissions
- Respects RLS policies
- Better security posture
- Audit-friendly

**Cons:**
- Need to grant permissions to `anon` or `authenticated` role
- May require RLS policies on underlying tables
- More complex permission setup

**Implementation:**
```sql
-- For each view, recreate with security_invoker = true
CREATE OR REPLACE VIEW v_live_dashboard_metrics 
WITH (security_invoker = true) AS
SELECT 
  (SELECT COUNT(*) FROM v_live_dashboard_alarms) as active_missions,
  -- ... rest of view definition
;

-- Grant SELECT to the role your dashboard uses
GRANT SELECT ON v_live_dashboard_metrics TO anon;
GRANT SELECT ON v_live_dashboard_metrics TO authenticated;
```

---

### Option 2: Keep SECURITY DEFINER with Restrictions

**Pros:**
- Simpler permission management
- Views already working
- No changes to underlying permissions

**Cons:**
- Security risk remains
- Need additional access controls
- Not recommended for production

**Implementation:**
```sql
-- Keep views as-is but add RLS on the views themselves
ALTER VIEW v_live_dashboard_metrics OWNER TO postgres;

-- Create RLS policy on the view (if needed)
-- Note: This is complex and not always possible with views
```

---

### Option 3: Use Functions Instead of Views

**Pros:**
- Fine-grained control over data access
- Can add custom logic for filtering
- Better for complex permission scenarios

**Cons:**
- Requires rewriting all views as functions
- API calls need to change from `.select('*')` to `.rpc('function_name')`
- More maintenance overhead

**Implementation:**
```sql
CREATE OR REPLACE FUNCTION get_live_dashboard_metrics()
RETURNS TABLE (
  active_missions bigint,
  total_customers bigint,
  -- ... other fields
) 
LANGUAGE SQL
SECURITY INVOKER  -- ← Key difference
AS $$
  SELECT 
    (SELECT COUNT(*) FROM v_live_dashboard_alarms) as active_missions,
    -- ... rest of query
  ;
$$;

-- Grant execute to dashboard users
GRANT EXECUTE ON FUNCTION get_live_dashboard_metrics() TO anon;
```

---

## 🎯 Recommended Action Plan

### For Internal Dashboard (Low Priority):
If your dashboard is only accessible to internal users with proper authentication:
1. ✅ **Accept the warnings** for now
2. Document who has access
3. Plan to fix in next major update

### For Public/Multi-Tenant Dashboard (HIGH Priority):
If your dashboard is public or multi-tenant:
1. 🚨 **Fix immediately** - Use Option 1 (SECURITY INVOKER)
2. Audit what data is exposed
3. Add RLS policies if needed
4. Test thoroughly after changes

---

## 📝 Step-by-Step Fix (Option 1)

### Step 1: Check Current Permissions
```sql
-- See what roles can access the mongo schemas
SELECT grantee, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_schema LIKE 'mongo_%_prod_flyt_now_auto'
LIMIT 20;
```

### Step 2: Grant Necessary Permissions
```sql
-- Grant SELECT on mongo schemas to anon role (or authenticated)
GRANT USAGE ON SCHEMA mongo_us_prod_flyt_now_auto TO anon;
GRANT USAGE ON SCHEMA mongo_eu_prod_flyt_now_auto TO anon;

GRANT SELECT ON ALL TABLES IN SCHEMA mongo_us_prod_flyt_now_auto TO anon;
GRANT SELECT ON ALL TABLES IN SCHEMA mongo_eu_prod_flyt_now_auto TO anon;

-- If you only want authenticated users:
GRANT USAGE ON SCHEMA mongo_us_prod_flyt_now_auto TO authenticated;
-- ... repeat for authenticated role
```

### Step 3: Recreate Views with SECURITY INVOKER
```sql
-- Example for v_live_dashboard_metrics
CREATE OR REPLACE VIEW public.v_live_dashboard_metrics 
WITH (security_invoker = true) AS
SELECT 
  (SELECT COUNT(*) FROM v_live_dashboard_alarms) as active_missions,
  -- ... copy the rest of the current view definition
;

-- Grant SELECT on the view
GRANT SELECT ON v_live_dashboard_metrics TO anon;
GRANT SELECT ON v_live_dashboard_metrics TO authenticated;
```

### Step 4: Test
```sql
-- Test as anon user
SET ROLE anon;
SELECT * FROM v_live_dashboard_metrics;
RESET ROLE;

-- Verify no errors and data looks correct
```

### Step 5: Repeat for All 7 Views
Apply the same process to:
- v_live_dashboard_alarms
- v_live_flight_hours
- v_live_dashboard_sites
- v_live_top_orgs_by_flights
- v_live_dashboard_events
- v_live_missions_per_hour

---

## 🔗 Resources

- [Supabase Docs: Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [PostgreSQL: SECURITY DEFINER vs INVOKER](https://www.postgresql.org/docs/current/sql-createview.html)
- [Supabase Database Linter](https://supabase.com/docs/guides/database/database-linter?lint=0010_security_definer_view)

---

## 📊 Summary

| Issue | Severity | Count | Impact |
|-------|----------|-------|--------|
| SECURITY DEFINER Views | ERROR | 7 | Data exposure risk |
| Function Search Path | WARN | 60+ | Lower priority |
| Unused Indexes | INFO | 20+ | Performance only |

**Priority**: Focus on fixing the 7 SECURITY DEFINER view warnings first.

---

## 🤔 Decision Time

**Question for you:**
1. Is this dashboard **internal only** or **public-facing**?
2. Do you have **authentication** protecting these views?
3. Should **any user** be able to see **all organizations' data**?

Based on your answers:
- **Internal + Authenticated**: Medium priority, plan fix for next sprint
- **Public or Multi-tenant**: **Fix immediately** with Option 1

Let me know how you'd like to proceed!
