# CivicOS repository structure

CivicOS is an urban intelligence platform for municipalities, built around Mumbai's 24 BMC wards. The repository holds three deployable parts and the data that feeds them:

| Part | Folder | Runs on |
|---|---|---|
| Web app (React + Vite) | `civicos/apps/web` | Vercel or Netlify |
| API (Python, FastAPI) | `civicos/apps/api` | Render (Docker) |
| Database (PostgreSQL + PostGIS + pgvector) | `civicos/supabase` | Supabase |
| Published Mumbai data and offline models | `civicos/data/mumbai` | Run once, output goes into the migrations |

```
CivicOS-New/
├── README.md                  Repository title only (the full guide is civicos/README.md)
├── render.yaml                Render Blueprint: builds and deploys the API from civicos/apps/api
├── REPO_STRUCTURE.md          This file
└── civicos/
    ├── README.md              Full project guide: setup, data sources, features, roles
    ├── docker-compose.yml     Runs the API locally (optional Redis worker and Qdrant vector store)
    ├── .github/workflows/ci.yml   CI: web lint/type check/build, API tests + Docker build, database tests
    ├── apps/
    │   ├── web/               Front end
    │   └── api/               Back end
    ├── supabase/              Database schema, security rules and database tests
    └── data/mumbai/           Extraction of the published Mumbai figures and offline model training
```

## How the parts talk to each other

```
Browser (React app) ──── reads dashboards, maps, complaints ────▶ Supabase (Postgres, RLS decides what each user sees)
        │                                                              ▲
        └──── assistant, AI analysis, accounts, live AQI/traffic ──▶ API (FastAPI on Render) ── runs every query as the user
                                                                       │
                                                                       └──▶ Gemini, CPCB/WAQI/OpenWeather, TomTom
```

Every tenant table has an `organization_id`, and PostgreSQL Row Level Security filters each row by the signed-in user's municipality and role. The API applies the same user identity to its own database connection, so a bug in either part cannot expose another municipality's data.

---

## `civicos/apps/web` (front end)

React 19 single-page app built with Vite 6, Tailwind CSS 4, MapLibre (maps) and Recharts (charts). It was first written for Next.js, so the folder layout still follows Next.js conventions (`app/`, route groups in brackets), and a small compatibility layer in `src/compat` makes those pages run under React Router.

| Path | What it does |
|---|---|
| `index.html`, `src/main.jsx` | Entry point; mounts the app, the auth provider and the redirect handling |
| `src/App.jsx` | The route table: which URL shows which page |
| `src/layouts/AppLayout.jsx` | Signed-in shell: sidebar menu per role, mobile menu, route guard, header |
| `src/context/AuthContext.jsx` | Holds the Supabase session, role and municipality for the whole app |
| `src/compat/` | Next.js shims for Vite (`redirect`, `Link`, `useRouter`, server-only stubs, async page loader) |
| `src/Reactbits/`, `src/components/SplineScene.jsx` | Landing page visuals (3D scene, animated background, nav, team lanyards) |
| `vite.config.js` | Build config; injects only public settings (Supabase URL and key, API URL) into the browser bundle |
| `vercel.json`, `netlify.toml`, `public/_redirects` | Hosting config so every URL serves the single-page app |
| `public/` | Favicon set, web manifest, team photos |

### `app/` (pages)

| Route | Folder | Who sees it | What it does |
|---|---|---|---|
| `/` | `app/page.jsx` | Everyone | Landing page |
| `/login`, `/register`, `/join` | `app/(auth)/` | Everyone | Sign in, register a municipality, resident sign-up |
| `/auth/accept` | `app/auth/accept/` | Invited staff | Accept an invitation and set a password |
| `/dashboard` | `app/(app)/dashboard/` | All roles | KPIs, City Health Index, live AQI and weather; residents pick a municipality |
| `/map` | `app/(app)/map/` | Staff | Wards shaded by any published indicator, plus operational layers |
| `/work` | `app/(app)/work/` | Officers, admins | One queue for resident complaints and work orders: review, assign, start, resolve, verify, reopen |
| `/employee` | `app/(app)/employee/` | Field workers | My work: own complaints and work orders with the next step for each |
| `/complaints` | `app/(app)/complaints/` | Residents | My complaints (all municipalities); `/complaints/new` to report, `/complaints/:id` for details and history |
| `/tasks/:id` | `app/(app)/tasks/` | Staff | A work order's details and its inspection report (the list itself redirects to Work) |
| `/water`, `/waste`, `/traffic` | `app/(app)/…` | Staff | Published figures plus the operations models; Traffic also shows live TomTom congestion |
| `/assistant` | `app/(app)/assistant/` | Staff | Questions answered with citations; `/assistant/documents` to upload documents |
| `/insights`, `/analytics` | `app/(app)/…` | Officers, admins | Rule-based recommendations; forecasts to 2028 and ward clustering |
| `/employees` | `app/(app)/employees/` | Admins, officers | Team workload, departments, Add employee tab |
| `/settings` | `app/(app)/settings/` | Admins | Organisation, plan and usage, departments, audit log |
| `/account` | `app/(app)/account/` | Everyone signed in | Own details and password change (opened from the name in the sidebar) |
| `/admin` | `app/(app)/admin/` | Super admin | All registered municipalities |

Files named `actions.ts` next to a page hold that page's form handlers (for example `work/actions.ts` sends every Work button to the right workflow).

### `components/` (shared UI)

| Folder or file | Contents |
|---|---|
| `dashboard/` | KPI cards, charts, the live AQI and weather card (`live-conditions.jsx`) |
| `ops/` | Operations maps and charts, traffic simulator, live traffic panel (`live-traffic.jsx`) |
| `map/city-map.jsx` | The ward choropleth map |
| `complaints/` | Report form (map pin, photo), status and priority badges |
| `assistant/` | Answer view with source markers and charts, document upload |
| `analytics/` | Forecast and clustering views |
| `tasks/` | Inspection report form and report list |
| `employee/change-password.jsx`, `password-field.jsx` | Password change and the password field with the live rule checklist |
| `municipality-picker.jsx` | Residents' municipality selector |
| `logo.jsx`, `sidebar.jsx`, `ui.jsx`, `filter-bar.jsx` | Logo, sidebar menu, basic UI elements, filters |

### `lib/` (helpers)

| File | Purpose |
|---|---|
| `api.ts` | Calls to the Render API (with or without the user's token) |
| `auth.ts` | `requireSession()`: the signed-in user's role, municipality and department |
| `permissions.ts` | Roles, menu items per role, and which pages each role may open |
| `validation.ts` | Password and email rules (the API enforces the same rules) |
| `supabase/client.js` | The Supabase browser client |
| `complaints.ts`, `tasks.ts`, `ops.ts`, `dashboard.ts`, `filters.ts`, `map-style.ts`, `chart-colors.ts` | Labels, formatting, filters, map style and chart colours |

---

## `civicos/apps/api` (back end)

Python 3.12 FastAPI service in Docker. It does the work that needs secret keys or heavier computing.

| Path | What it does |
|---|---|
| `app/main.py` | All HTTP endpoints (assistant, documents, complaint AI, operations jobs, accounts, live data) |
| `app/config.py` | Settings read from environment variables |
| `app/auth.py` | Verifies the user's Supabase token; residents may have no municipality |
| `app/db.py` | Database connections that run as the signed-in user (so RLS applies) |
| `app/accounts.py` | Registration, resident sign-up, adding employees, the public data API; password and email rules |
| `app/environment.py` | Live air quality and weather: CPCB AQI, WAQI, OpenWeather, Open-Meteo fallback, Indian AQI calculation, caching |
| `app/traffic_live.py` | Live traffic from TomTom: 17 corridors, incidents, map tile proxy, quota control |
| `app/providers.py` | Gemini models (answers, embeddings, re-ranking, vision) behind small interfaces |
| `app/assistant/` | The assistant: tool routing, evidence and citation checking |
| `app/rag/` | Document pipeline: text extraction, chunking, embedding, optional Qdrant vector store |
| `app/complaints/ai.py` | Complaint category and duplicate matching by meaning, photo check |
| `app/data.py` | Fixed, parameterised read queries used by the assistant's tools |
| `app/ops/` | Operations models: demo data generator, water (Isolation Forest, XGBoost), waste (fill forecasts, OR-Tools routes), traffic (forecasts, what-if assignment), job runner |
| `app/worker.py` | Celery worker for background jobs and nightly retraining (only with `REDIS_URL`) |
| `migrations/` | Alembic wrappers that apply the SQL files from `supabase/migrations` in order |
| `tests/` | 131 pytest tests; external services are mocked |
| `Dockerfile`, `requirements*.txt`, `.env.example` | Container build, dependencies, list of settings |

---

## `civicos/supabase` (database)

| Path | What it does |
|---|---|
| `migrations/0001`–`0024` | The schema in order: SaaS tables and RLS (0001–0004), complaints and workflow (0005, 0010), published indicators and dashboard queries (0006–0009), assistant, insights, storage (0012–0015), forecasts (0016, 0023), document vectors (0017, 0022), operations, complaint AI, field teams (0018–0021), residents across municipalities and the employee portal (0024) |
| `all_migrations.sql` | All migrations in one file, for pasting into the Supabase SQL editor; rebuilt by `build_all_migrations.py` |
| `reset.sql` | Drops everything, to start a project from scratch |
| `tests/` | Tenant-isolation tests run in CI against plain PostgreSQL 16 (`shim_vanilla_postgres.sql` stands in for Supabase's auth and storage) |

---

## `civicos/data/mumbai` (published data)

| Path | What it does |
|---|---|
| `pdf_to_text.py`, `extract_praja_tables.py` | Extract the tables from the Praja Foundation reports |
| `praja_tables.json` | The extracted figures, each with its report, table and page |
| `simplify_wards.py`, `wards_simplified.json` | DataMeet ward boundaries, simplified for fast maps |
| `build_sql.py` | Writes `supabase/migrations/0008_mumbai_data.sql` from the two files above |
| `ml/train.py`, `ml/results.json`, `ml/build_ml_sql.py` | Ward clustering and backtested forecasts; results become migrations 0009, 0016 and 0023 |
| `README.md`, `ml/README.md` | How the data was extracted and checked, and how each forecast was chosen |

---

## Configuration and deployment

| Where | Settings |
|---|---|
| Render (API) | `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `OPENWEATHER_API_KEY`, `WAQI_TOKEN`, `TOMTOM_API_KEY`, `VECTOR_STORE` |
| Vercel / Netlify (web) | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL` (public values only) |
| Local | `civicos/apps/api/.env` and `civicos/apps/web/.env.local` (both git-ignored) |

Pushing to `main` deploys automatically: Render rebuilds the API from `render.yaml`, and Vercel or Netlify rebuilds the web app with root directory `civicos/apps/web`. CI runs on every push.
