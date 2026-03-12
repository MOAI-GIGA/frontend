# GIGA Project Connect — Mozambique

> Frontend for school connectivity visualization and optimal tower network planning in Mozambique.
> Client: **GIGA (UNICEF–ITU)** · Developer: **MOAI Analytics** · License: **MIT**

---

## Quick Start

```bash
git clone <repository-url>
cd giga-maps
npm install
npm run dev          # → http://localhost:5173
```

Default login: `admin` / `giga2026`

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
- [Data Layer](#data-layer)
- [Development Workflow](#development-workflow)
- [Scripts Reference](#scripts-reference)
- [Testing](#testing)
- [Adding a New Layer](#adding-a-new-layer)
- [Build & Deployment](#build--deployment)
- [Docker](#docker)
- [Code Conventions](#code-conventions)
- [License](#license)

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | React | 19.2.0 |
| Language | TypeScript | 5.9.3 (strict) |
| Build Tool | Vite | 7.x |
| Map Engine | MapLibre GL JS | 5.17.0 |
| Styling | Tailwind CSS | 4.1.18 |
| Icons | react-icons | 5.5.0 |
| Testing | Vitest + React Testing Library | 4.x / 16.x |
| Linting | ESLint (flat config) | 9.x |
| Formatting | Prettier | 3.x |

Node.js ≥ 18 and npm ≥ 9 required.

---

## Project Structure

```
giga-maps/
├── public/
│   ├── data/
│   │   ├── schools_climate_index.geojson     # Climate risk index per school
│   │   ├── schools_social_index.geojson      # Social vulnerability index per school
│   │   ├── schools_access_index.geojson      # Infrastructure access index per school
│   │   ├── towers_existing.geojson           # Existing tower locations
│   │   ├── priority_school/                  # 8 school priority GeoJSON variants
│   │   └── priority_tower/                   # 27 tower placement GeoJSON variants (K50 + K200 + K400)
│   ├── icons/                                # SVG marker icons (house.svg)
│   └── img/                                  # Logos: GIGA, UNICEF, ITU, MOAI
├── src/
│   ├── components/
│   │   ├── Map/
│   │   │   └── MapContainer.tsx              # Core map: layers, icons, interactions  
│   │   └── UI/
│   │       ├── Sidebar.tsx                   # Layer toggle panel with priority/K-value selectors
│   │       ├── ConnectivityFilter.tsx        # Multi-section filter (connectivity, electricity, education)
│   │       ├── FilterPanel.tsx               # Connectivity status toggle buttons (Yes/No/Unknown)
│   │       ├── Slider.tsx                    # Index threshold slider (0–100)
│   │       ├── MapControls.tsx               # Zoom, fit-bounds, style toggle
│   │       ├── LoginModal.tsx                # Authentication modal
│   │       ├── LogoutConfirmModal.tsx        # Two-step logout confirmation
│   │       ├── LoaderModal.tsx               # Loading overlay with spinner
│   │       ├── InfoModal.tsx                 # Help and usage documentation modal
│   │       ├── PrioritySelector.tsx          # Priority level selector (1–5)
│   │       ├── KValueSelector.tsx            # Tower K-value selector (50/200/400)
│   │       └── ConnectedSchoolsBanner.tsx    # Real-time connected school count banner
│   ├── hooks/
│   │   └── useGeoJSON.ts                     # Async GeoJSON loader with validation
│   ├── types/
│   │   └── geojson.ts                        # SchoolProperties, LayerConfig, FilterState, etc.
│   ├── test/                                 # Vitest test suite (27 tests)
│   ├── App.tsx                               # Root component with auth gating
│   ├── main.tsx                              # React 19 entry point
│   └── index.css                             # Global styles + responsive breakpoints
├── Dockerfile                                # Multi-stage production image
├── vite.config.ts                            # Build + test config
├── tsconfig.json                             # TypeScript project references
├── eslint.config.js                          # ESLint flat config
└── .prettierrc                               # Prettier config
```

---

## Architecture

### State flow

```
App.tsx
  └─ isAuthenticated ──► LoginModal (if false)
  └─ MapContainer.tsx (if true)
       ├─ Sidebar.tsx          ◄── layerVisibility, priorityLevel, kValue
       ├─ ConnectivityFilter   ◄── filterState (connectivity/electricity/edu)
       ├─ Slider               ◄── Threshold (0–100)
       ├─ MapControls          ◄── mapStyle, zoom actions
       ├─ Tooltip              ◄── hoveredSchool (planned — not active in this release)
       ├─ ConnectedSchoolsBanner ◄── visible school count
       ├─ LoaderModal          ◄── isLoading
       └─ InfoModal            ◄── showInfo
```

All state is local to `MapContainer.tsx`. There is no global state manager (Redux/Zustand). Layers are driven by the `layers` array defined inside `MapContainer.tsx`.

### useGeoJSON hook

```ts
const { data, loading, error, refetch } = useGeoJSON<SchoolsGeoJSON>(url);
```

Fetches and validates a GeoJSON `FeatureCollection`. Validates that the response is `application/json` and has a `features` array. Throws a typed error for HTTP failures and malformed responses.

### Layer config pattern

Each layer is a `LayerConfig` object:
```ts
interface LayerConfig {
  id: string;
  name: string;
  color: string;
  dataPath: string;        // relative to public/
  visible: boolean;
  priority?: number;       // 1–5
  kValue?: 50 | 200 | 400;
  children?: LayerConfig[];
  isParent?: boolean;
  // ... additional display metadata
}
```

---

## Data Layer

### Base layers

| File | Description | Size |
|---|---|---|
| `schools_climate_index.geojson` | Climate risk index per school point | ~6.3 MB |
| `schools_social_index.geojson` | Social vulnerability index per school | ~6.2 MB |
| `schools_access_index.geojson` | Infrastructure access index per school | ~6.4 MB |
| `towers_existing.geojson` | Existing tower locations (Points) | ~2.3 MB |

### Priority school layers (8 variants)

Filename pattern: `priority_school/schools_priority_index_{weights}.geojson`

| Weights key | Description |
|---|---|
| `cli3_soc3_acc3` | Equal weight: Climate 3, Social 3, Access 3 |
| `cli3_soc3_acc5_hea3_pow3_roa3` | Access-heavy with sub-index breakdown |
| `cli3_soc5_acc3_pov3_nut3` | Social-heavy with poverty and nutrition sub-indices |
| `cli5_soc3_acc3_hea3_geo3_sho3_hyd3` | Climate-heavy with full sub-index set |
| *(+ 4 variants with one elevated sub-index each)* | |

### Priority tower layers (27 variants)

Filename pattern: `priority_tower/optimal_towers_K{value}_{weights}_EPSG4326.geojson`

K-values: `50`, `200`, `400` — total number of towers to install (budget constraint, not coverage radius)
Weight combinations: same 9 patterns as school priority layers
Projection: EPSG:4326

### School feature schema

```ts
{
  type: "Feature",
  geometry: { type: "Point", coordinates: [lng, lat] },
  properties: {
    school_id_giga: string,                   // GIGA global identifier
    connectivity: "Yes" | "No" | "Unknown",   // Internet connectivity status
    electricity_availability: "Yes" | "No" | null, // Electricity status
    education_level: string,                  // "Primary", "Primary and Secondary", etc.
    PRIORITY_IDX: number,  // Composite priority score (0–100)
    CLIM_IDX: number,      // Climate axis (0–100)
    HEAT_IDX: number,      // Extreme heat sub-index
    GEO_IDX: number,       // Geological risk sub-index
    SHOCK_IDX: number,     // Climate shocks sub-index
    HYDRO_IDX: number,     // Hydrological risk sub-index
    SOCIAL_IDX: number,    // Social axis (0–100)
    POVERTY_IDX: number,   // Poverty sub-index
    NUTRI_IDX: number,     // Nutritional vulnerability sub-index
    ACCESS_IDX: number,    // Infrastructure access axis (0–100)
    HEALTH_IDX: number,    // Health access sub-index
    ROAD_IDX: number,      // Road infrastructure sub-index
  }
}
```

---

## Development Workflow

### Prerequisites

```bash
node --version   # ≥ 18
npm --version    # ≥ 9
```

### Setup

```bash
npm install
npm run dev
```

### Before committing

```bash
npm run typecheck       # TypeScript — must pass with 0 errors
npm run lint            # ESLint — 0 errors (35 known warnings, threshold 40)
npm run format:check    # Prettier — all files must be formatted
npm test                # Vitest — 27/27 must pass
```

Or run all at once:

```bash
npm run typecheck && npm run lint && npm run format:check && npm test
```

---

## Scripts Reference

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server (HMR) |
| `npm run build` | TypeScript check + production build |
| `npm run preview` | Serve production build locally |
| `npm run typecheck` | Run `tsc --noEmit` (no output, just type errors) |
| `npm run lint` | ESLint with `--max-warnings 40` (35 known warnings within threshold) |
| `npm run lint:fix` | Auto-fix ESLint issues |
| `npm run format` | Prettier write over `src/**/*.{ts,tsx,css,json}` |
| `npm run format:check` | Check formatting without modifying files |
| `npm test` | Vitest single run |
| `npm run test:watch` | Vitest interactive watch mode |
| `npm run test:coverage` | Coverage report (v8, lcov output) |

---

## Testing

Tests live in `src/test/`. Run with Vitest in jsdom environment.

```
src/test/
├── setup.ts                          # @testing-library/jest-dom matchers
├── App.test.tsx                      # Auth flow, localStorage persistence (4)
├── hooks/
│   └── useGeoJSON.test.ts            # Fetch, validation, error handling, refetch (7)
└── components/
    ├── LoginModal.test.tsx           # Render, inputs, submit, close (4)
    ├── Slider.test.tsx               # Render, input, callback, min/max (4)
    ├── PrioritySelector.test.tsx     # Render, selection, onChange (3)
    ├── KValueSelector.test.tsx       # Render, onChange (2)
    └── LoaderModal.test.tsx          # Open/closed states, spinner (3)
```

Total: **27 tests across 7 files**, all must pass before merging.

Coverage excludes: `src/test/`, `src/main.tsx`, `*.d.ts` files.

---

## Adding a New Layer

1. Place GeoJSON in `public/data/` (or a subdirectory)
2. Add a `LayerConfig` entry to the `layers` array in `MapContainer.tsx`
3. Add the corresponding MapLibre source and layer via `map.addSource()` / `map.addLayer()`
4. Add a toggle entry to `Sidebar.tsx` if user-controllable
5. Update `src/types/geojson.ts` if the feature schema is new

Prefer extending existing patterns (color interpolation expressions, icon rendering) before introducing new ones.

---

## Build & Deployment

### Production build

```bash
npm run build
# Output: dist/
```

Build applies:
- Terser minification with `console.log` and `debugger` removal
- Vendor chunk splitting: `vendor` (React/ReactDOM), `maplibre` (MapLibre GL)
- Source maps disabled
- `noindex, nofollow` meta tag (internal tool — not for public indexing)

### Netlify

Deployed on Netlify from the `master` branch. Configuration in `netlify.toml`:
- Build command: `npm run build`, publish directory: `dist/`
- SPA redirect rule (`/* → /index.html`)
- GeoJSON served as `application/json` → triggers automatic gzip/Brotli compression on the CDN
- Security headers: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`

**Live URL:** https://moai-giga.netlify.app/

---

## Docker

```bash
# Build
docker build -t giga-maps .

# Run
docker run -p 8080:80 giga-maps
# → http://localhost:8080
```

Multi-stage build: `node:20-alpine` (build) → `nginx:alpine` (serve). SPA fallback routing configured via `try_files`.

---

## Code Conventions

- **TypeScript strict mode** — no `any`, no unused variables (enforced by ESLint)
- **Prettier** — single quotes, semicolons, trailing commas, print width 100, LF line endings
- **Component files** — one default export per file, named same as file
- **No global state** — all state local to `MapContainer.tsx` passed down as props
- **GeoJSON files** excluded from Prettier (large files, formatter excluded via `.prettierignore`)
- **Comments** in English only
- **No `console.log`** in production code (Terser drops them, but keep source clean)

---

## License

[MIT](LICENSE) — Copyright © 2025–2026 MOAI Analytics · GIGA UNICEF–ITU
