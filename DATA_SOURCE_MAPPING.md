# Dashboard Data Source Mapping

---

## 📝 **Complete View Summary**

| Supabase View | Purpose | Key Columns | Used In |
|---------------|---------|-------------|---------|
| `v_live_dashboard_metrics` | Main dashboard metrics | `active_missions`, `drones_online`, `flight_hours_today`, `countries_active`, `total_customers` | Overlay metrics |
| `v_live_dashboard_sites` | Site locations and status | `site_id`, `site_name`, `org_name`, `latitude`, `longitude`, `is_active`, `active_device_count` | Globe markers, Active Sites list |
| `v_live_dashboard_events` | Recent mission events | `event_id`, `event_type`, `message`, `location`, `organization_name`, `event_timestamp` | Event Feed |
| `v_live_missions_per_hour` | Missions trend data | `hour`, `mission_count` | Missions chart, Total missions count |
| `v_live_flight_hours` | Flight hours trend data | `hour`, `flight_hours` | Flight hours chart |
| `v_live_top_orgs_by_flights` | Top organizations by flights | `organization_id`, `organization_name`, `total_flights`, `rank` | Top Organizations bar chart |

---

## 🗃️ **Base Tables Used by Each View**

This section shows which underlying MongoDB tables (synced via Fivetran) are queried by each Supabase view.

### **1. `v_live_missions_per_hour`**
**Purpose**: Hourly mission count for last 24 hours

**Base Tables:**
- `mongo_us_prod_flyt_now_auto.flight_logs` (US region flights)
- `mongo_eu_prod_flyt_now_auto.flight_logs` (EU region flights)

**Columns Used:**
- `started_at` - Mission start timestamp (filtered: last 24 hours)
- `_fivetran_deleted` - Soft delete flag (excluded if true)

**Logic:** Counts flights per hour bucket, combines US + EU data

---

### **2. `v_live_flight_hours`**
**Purpose**: Flight hours per hour bucket for last 24 hours

**Base Tables:**
- `mongo_us_prod_flyt_now_auto.flight_logs` (US region)
- `mongo_eu_prod_flyt_now_auto.flight_logs` (EU region)

**Columns Used:**
- `started_at` - Mission start timestamp
- `end_at` - Mission end timestamp
- `_fivetran_deleted` - Soft delete flag

**Logic:** Calculates `SUM(end_at - started_at)` converted to hours per hour bucket

---

### **3. `v_live_dashboard_metrics`**
**Purpose**: Aggregated metrics (drones online, customers, countries, flight hours)

**Base Tables:**
- `mongo_us_prod_flyt_now_auto.organizations` (US region)
- `mongo_eu_prod_flyt_now_auto.organizations` (EU region)
- `mongo_us_prod_flyt_now_auto.flight_logs` (US flights)
- `mongo_eu_prod_flyt_now_auto.flight_logs` (EU flights)
- `mongo_us_prod_flyt_now_auto.devices` (US devices)
- `mongo_eu_prod_flyt_now_auto.devices` (EU devices)
- `mongo_us_prod_flyt_now_auto.sites` (US sites)
- `mongo_eu_prod_flyt_now_auto.sites` (EU sites)
- `mongo_us_prod_flyt_now_auto.members` (US members)
- `mongo_eu_prod_flyt_now_auto.members` (EU members)
- `mongo_us_prod_flyt_now_auto.user_details_v_2` (User location data)
- `v_live_dashboard_alarms` (For active missions count)
- `v_live_flight_hours` (For flight hours today)

**Columns Used:**
- **Organizations**: `_id`, `is_delete`
- **Flight Logs**: `started_at`, `site_id`, `drone_id`, `docking_station_id`
- **Devices**: `_id`, `binding_id`, `is_delete`
- **Sites**: `_id`, `organization_id`, `is_delete`
- **Members**: `user_id`, `organization_id`, `_fivetran_deleted`
- **User Details**: `_id`, `additional_info->>'country'`

**Logic:** Complex aggregation combining multiple sources

---

### **4. `v_live_dashboard_sites`**
**Purpose**: Active site locations with device counts

**Base Tables:**
- `mongo_us_prod_flyt_now_auto.sites` (US region)
- `mongo_eu_prod_flyt_now_auto.sites` (EU region)
- `mongo_us_prod_flyt_now_auto.organizations` (US orgs)
- `mongo_eu_prod_flyt_now_auto.organizations` (EU orgs)
- `mongo_us_prod_flyt_now_auto.devices` (US devices)
- `mongo_eu_prod_flyt_now_auto.devices` (EU devices)
- `mongo_us_prod_flyt_now_auto.flight_logs` (US flights for activity check)
- `mongo_eu_prod_flyt_now_auto.flight_logs` (EU flights for activity check)

**Columns Used:**
- **Sites**: `_id`, `name`, `organization_id`, `location` (lat/lng), `is_delete`
- **Organizations**: `_id`, `name`
- **Devices**: `site_id`, `status`, `is_delete`
- **Flight Logs**: `site_id`, `started_at` (last 24h for active check)

**Logic:** Aggregates devices per site, joins org names, determines active status

---

### **5. `v_live_dashboard_events`**
**Purpose**: Recent mission events/activities

**Base Tables:**
- `mongo_us_prod_flyt_now_auto.flight_logs` (US region)
- `mongo_eu_prod_flyt_now_auto.flight_logs` (EU region)
- `mongo_us_prod_flyt_now_auto.sites` (Site names)
- `mongo_eu_prod_flyt_now_auto.sites` (Site names)
- `mongo_us_prod_flyt_now_auto.organizations` (Org names)
- `mongo_eu_prod_flyt_now_auto.organizations` (Org names)

**Columns Used:**
- **Flight Logs**: `_id`, `started_at`, `end_at`, `site_id`, `organization_id`, `mission_name`
- **Sites**: `_id`, `name`, `location`
- **Organizations**: `_id`, `name`

**Logic:** Transforms flight starts/completions into event feed entries

---

### **6. `v_live_top_orgs_by_flights`**
**Purpose**: Top 10 organizations by flight count (last 7 days)

**Base Tables:**
- `mongo_us_prod_flyt_now_auto.flight_logs` (US flights)
- `mongo_eu_prod_flyt_now_auto.flight_logs` (EU flights)
- `mongo_us_prod_flyt_now_auto.organizations` (Org details)
- `mongo_eu_prod_flyt_now_auto.organizations` (Org details)

**Columns Used:**
- **Flight Logs**: `organization_id`, `started_at` (last 7 days)
- **Organizations**: `_id`, `name`, `is_delete`

**Logic:** Groups flights by organization, ranks by count, returns top 10

---

## 🔍 **Data Flow Architecture**

```
Supabase PostgreSQL (Production Data via Fivetran)
    ↓
Supabase Views (v_live_*)
    ↓
API Functions (api/trends.ts, api/sites.ts)
    ↓
React State (useState hooks in App.tsx)
    ↓
Dashboard Components (Globe, EventFeed, Charts, Metrics)
```

---

## ⚙️ **Configuration**

**Environment Variables Required:**
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous key

**Location**: `.env.local` file in project root

---

## 📌 **Notes**

1. **Real-time Updates**: Data is NOT real-time. It's fetched via polling every 1 hour.
2. **View Updates**: Supabase views are regular views (not materialized), so they always reflect the latest data from underlying tables when queried.
3. **Fivetran Sync**: The underlying MongoDB production data is synced to PostgreSQL via Fivetran on a scheduled basis.
4. **Time Zone**: All timestamps are in UTC and converted to local time for display.
5. **Data Filtering**: Views include built-in filters for time ranges (e.g., last 24 hours, last 7 days).
6. **Multi-Region**: All views combine data from both US (`mongo_us_prod_flyt_now_auto`) and EU (`mongo_eu_prod_flyt_now_auto`) regions using UNION ALL.
