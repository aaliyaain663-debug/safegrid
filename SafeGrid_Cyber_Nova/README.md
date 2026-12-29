# SAFEGRID — Smart Emergency Alert & Response System

> **"Every Second Matters. Every Alert Counts."**
> Built for **Hackathon Track 2 – Captain America**.

SAFEGRID is a full-stack emergency alert reporting and responder coordination platform built with **React + Vite + Tailwind CSS + Supabase (PostgreSQL, Auth, Realtime) + Leaflet + OpenStreetMap + Recharts**.

It prioritizes the end-to-end emergency workflow:

**Citizen → SOS Alert → Database → Responder Dashboard → Status Update → Citizen Notification**

---

## Key Features

### Citizen Portal
- Secure registration & login (public signup always assigns the `citizen` role).
- Prominent pulsing **SOS** trigger button from landing page & dashboard.
- Guided **4-step SOS reporting workflow**:
  1. Select emergency category (Medical, Fire, Accident, Natural Disaster, Personal Safety, Other) & priority.
  2. Share location via explicit browser GPS permission, interactive Leaflet map pin, or manual address fallback.
  3. Provide concise incident description & optional callback phone number.
  4. Review & confirm → instant confirmation receipt with unique Incident Code (`SG-YYYY-XXXXXX`).
- **My Reports** page with search, category/status filters, live status stepper (`Pending → Acknowledged → Responding → Resolved`), and responder notes.
- **Profile & Emergency Contacts** with full CRUD (add, edit, delete) protected by Row Level Security.
- Real-time notification bell & toast alerts when a responder updates your report.

### Responder Command Centre
- Strictly role-protected dashboard (`role = 'responder'`). Public users cannot self-assign responder access.
- Real-time KPI cards: **Total, Active, Pending, Resolved**, plus active Critical Alert banner.
- Interactive analytics charts (**Incidents by Category** bar chart & **Status Breakdown** donut chart).
- High-priority queue with one-click **Acknowledge** and full **Incident Detail Modal**.
- **Incident Management** page with search, category/status/priority filters, **List / Map toggle**, quick status dropdowns, response notes editor, and **CSV export**.
- **Interactive Incident Map** (Leaflet + OpenStreetMap dark tiles) with status-colored markers, pulsing active critical pins, click-to-inspect drawer, and inline status updates.

### Safety Information Centre & About
- Illustrated, tabbed **Safety Guide** covering Medical, Fire, Flood, Earthquake, Road Accidents, and General Preparedness with clear educational disclaimers and emergency hotlines.
- **About SAFEGRID** page showcasing the architecture flow, security model, and stack.

---

## Dual Mode: Live Supabase & Local Demo Mode

- **Live Supabase Mode**: Activated automatically when valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured in `.env`.
- **Local Demo Mode**: Automatically active (and prominently badged with an amber banner) when Supabase credentials are not configured yet. It uses `localStorage` + `BroadcastChannel`, so opening **Citizen in Tab 1** and **Responder in Tab 2** gives **real-time cross-tab synchronization** during offline hackathon judging!

> **Important:** Simulated demo incidents are explicitly flagged and are never connected to real emergency services.

---

## Demo Accounts (Local Demo Mode)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Citizen** | `citizen@safegrid.demo` | `Citizen@123` |
| **Responder** | `responder@safegrid.demo` | `Responder@123` |

On the `/login` page in Local Demo Mode, click **Demo Citizen** or **Demo Responder** to auto-fill credentials.

### Resetting Demo Data
- **Local Demo Mode:** Click **Reset Demo Data** in the dashboard sidebar or inside **Profile & Contacts**.
- **Live Supabase Mode:** Run `DELETE FROM public.incidents WHERE is_demo = true;` in the Supabase SQL Editor.

---

## Project Folder Structure

```text
safegrid/
├── public/
│   └── favicon.svg
├── supabase/
│   ├── schema.sql              # Complete DB schema, triggers, RLS, Realtime
│   └── seed_demo.sql           # Optional demo incidents (flagged is_demo = true)
├── src/
│   ├── components/
│   │   ├── common/             # Badges, BrandLogo, NotificationBell, ProtectedRoute, StatusStepper
│   │   ├── incidents/          # IncidentDetailModal
│   │   ├── layout/             # PublicNavbar, Footer, DashboardLayout
│   │   └── map/                # IncidentMap, LocationPickerMap
│   ├── context/                # AuthContext, IncidentContext, ToastContext
│   ├── hooks/                  # useGeolocation
│   ├── lib/                    # supabase client configuration
│   ├── pages/
│   │   ├── citizen/            # CitizenDashboardPage, SosReportPage, MyReportsPage, ProfilePage
│   │   ├── responder/          # ResponderDashboardPage, IncidentManagementPage, IncidentMapPage
│   │   ├── LandingPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── SafetyGuidePage.jsx
│   │   ├── AboutPage.jsx
│   │   └── NotFoundPage.jsx
│   ├── services/               # safegridService, demoStore, demoData
│   ├── styles/                 # Tailwind CSS + Leaflet dark overrides
│   ├── utils/                  # constants, formatters
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Local Installation & Development

```bash
# 1. Navigate to project folder
cd safegrid

# 2. Install dependencies
npm install

# 3. (Optional) Configure live Supabase credentials
cp .env.example .env
# Edit .env with your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

# 4. Run development server
npm run dev

# 5. Build for production
npm run build
```

Open `http://localhost:5173`. Without a `.env` file, the app immediately launches in clearly labelled **Local Demo Mode**.

---

## Supabase Backend Setup (Live Mode)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the full contents of `supabase/schema.sql`, and click **Run**.
   - Creates `profiles`, `incidents`, `emergency_contacts`, `notifications`.
   - Adds foreign keys, check constraints, and `updated_at` triggers.
   - Adds `handle_new_user()` trigger that **always sets `role = 'citizen'`** on public signups.
   - Adds `protect_profile_role()` trigger preventing users from self-escalating roles.
   - Enables **Row Level Security (RLS)** on all tables.
   - Adds notification triggers for new incidents and status/note updates.
   - Adds `incidents` and `notifications` to `supabase_realtime`.
3. Copy your **Project URL** and **anon public key** from **Settings → API** into `.env`.
   - **NEVER** put your `service_role` key in frontend code or `.env`.

### Secure Responder Provisioning

Public registration cannot assign responder access. To provision your initial responder account:
1. Register normally at `/register` using your responder email (e.g., `responder@safegrid.demo`).
2. In the **Supabase SQL Editor**, run:
   ```sql
   UPDATE public.profiles
   SET role = 'responder'
   WHERE email = 'responder@safegrid.demo';
   ```
3. Log out and log back in — the user will automatically route to `/responder`.

### Seeding Sample Data in Supabase (Optional)
After creating at least one citizen and promoting one responder, run `supabase/seed_demo.sql` in the SQL Editor. All sample records are marked `is_demo = true`.

---

## Deploying to Vercel

1. Push the `safegrid` folder to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Configure:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variables (for live Supabase mode):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**. `vercel.json` is already included with SPA rewrite rules so all React Router URLs (`/sos`, `/responder/map`, etc.) work on refresh.

---

## Security Highlights
- **No `service_role` key** anywhere in frontend code.
- **Role escalation blocked** at both the RLS policy level and PostgreSQL trigger level.
- **Private citizen records** (`profiles`, `incidents`, `emergency_contacts`, `notifications`) strictly isolated via `auth.uid() = user_id`.
- **XSS-safe map popups**: all user strings passed to Leaflet popups are HTML-escaped.
- **Explicit GPS consent** with full manual location fallback.

---

## Disclaimer
SAFEGRID is a hackathon demonstration platform built for **Track 2 – Captain America**. Safety guides are educational only and do not replace professional emergency services or medical advice. In a real emergency, immediately call your local emergency number (`112`, `911`, `108`, or `101`).
