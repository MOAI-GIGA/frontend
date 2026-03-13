# MOAI | GIGA — Technical Report

**Project:** School Connectivity Visualization Platform — Mozambique
**Client:** GIGA (UNICEF–ITU)
**Developer:** MOAI Analytics
**Version:** 1.1.0
**Date:** 2026-03-13

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Architecture Overview](#2-architecture-overview)
3. [Technology Stack](#3-technology-stack)
4. [Priority Index System](#4-priority-index-system)
5. [GeoJSON File Naming Convention](#5-geojson-file-naming-convention)
6. [Layer Hierarchy and Constraints](#6-layer-hierarchy-and-constraints)
7. [File Selection Algorithm](#7-file-selection-algorithm)
8. [Map Rendering Pipeline](#8-map-rendering-pipeline)
9. [Data Schema](#9-data-schema)
10. [Filtering and Interaction](#10-filtering-and-interaction)
11. [Security](#11-security)
12. [Deployment](#12-deployment)
13. [Testing](#13-testing)
14. [Delivery Checklist](#14-delivery-checklist)

---

## 1. Executive Summary

MOAI | GIGA - Mozambique is a single-page React application that renders multi-dimensional school connectivity priority indices on an interactive WebGL map. Decision-makers can configure relative weights across three analytical axes — Climate risk, Social vulnerability, and Accessibility — to generate a composite priority score (0–100) for each school. An optimal tower placement module complements the school index by surfacing recommended infrastructure locations based on the same weight configuration.

The application is fully client-side: all geospatial data is served as pre-computed static GeoJSON files, eliminating any backend dependency at runtime. No API keys are required for the map tiles (CARTO free tier).

---

## 2. Architecture Overview

```
src/
├── components/
│   ├── Map/
│   │   └── MapContainer.tsx       # Core component: layers, rendering, state
│   └── UI/
│       ├── Sidebar.tsx            # Layer panel with priority selectors
│       ├── ConnectivityFilter.tsx # Filter: connectivity, electricity, education
│       ├── FilterPanel.tsx        # Connectivity status toggle buttons
│       ├── Slider.tsx             # Index Selector threshold slider (0–100)
│       ├── MapControls.tsx        # Zoom, fit-bounds
│       ├── PrioritySelector.tsx   # Low / Medium / High selector (1–3)
│       ├── KValueSelector.tsx     # K=50 / K=200 / K=400 selector
│       ├── InfoModal.tsx          # In-app user guide
│       ├── LoginModal.tsx         # Authentication modal
│       └── LoaderModal.tsx        # Loading overlay
├── hooks/
│   └── useGeoJSON.ts             # Async GeoJSON loader with validation
├── types/
│   └── geojson.ts                # TypeScript interfaces
├── App.tsx                       # Root: auth gating, lazy map import
├── main.tsx                      # Entry point
└── index.css                     # Global styles + responsive breakpoints
```

**Data flow:**

1. User configures priority weights via the Sidebar.
2. `MapContainer` calls `generatePriorityPath()` to resolve the correct GeoJSON filename.
3. `useGeoJSON` fetches and validates the file.
4. MapLibre GL renders the layer using a pre-built color interpolation expression.
5. MapLibre `setFilter` expressions apply client-side filtering without re-fetching data.

---

## 3. Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | React | 19.2.0 |
| Language | TypeScript | 5.9.3 (strict mode) |
| Build Tool | Vite | 7.x |
| Map Engine | MapLibre GL JS | 5.17.0 |
| Tile Provider | CARTO (free tier) | — |
| Styling | Tailwind CSS | 4.1.18 |
| Linting | ESLint flat config | 9.x |
| Formatting | Prettier | 3.x |
| Testing | Vitest + React Testing Library | — |
| Container | Docker (Node 20 Alpine → Nginx Alpine) | — |
| Hosting | Netlify | — |

**Map styles (CARTO, no API key required):**

| Style | URL Pattern |
|---|---|
| Dark Matter | `basemaps.cartocdn.com/.../dark-matter/...` |
| Positron | `basemaps.cartocdn.com/.../positron/...` |

---

## 4. Priority Index System

### 4.1 Scale

All axes and sub-indices use a three-level ordinal scale:

| Level | Label | Code |
|---|---|---|
| 1 | Low | `1` |
| 2 | Medium (default) | `2` |
| 3 | High | `3` |

### 4.2 Parent Axes

| Axis | Code | Sub-indices |
|---|---|---|
| Climate | `cli` | Extreme Heat (`ext`), Geological (`geo`), Shocks (`sho`), Hydrological (`hyd`) |
| Social | `soc` | Poverty (`pov`), Nutritional (`nut`) |
| Access | `acc` | Health (`hea`), Power (`pow`), Road (`roa`) |

### 4.3 Color Gradient

Priority scores (0–100) are mapped to a continuous color gradient:

| Score | Color |
|---|---|
| 0 | `#7CCF35` (green) |
| 25 | `#FFDF20` (yellow) |
| 50 | `#FF8904` (orange) |
| 75 | `#E7180B` (red) |
| 100 | `#9F0712` (dark red) |

Implemented as a MapLibre `interpolate → linear` expression on the `PRIORITY_IDX` property.

---

## 5. GeoJSON File Naming Convention

### 5.1 School Priority Files

```
public/data/priority_school/schools_priority_index_{combination}.geojson
```

### 5.2 Tower Placement Files

```
public/data/priority_tower/optimal_towers_K{k}_{combination}_EPSG4326.geojson
```

Where `{k}` is `50`, `200`, or `400` (total towers to install).

### 5.3 Combination String Format

Parent axes are always present, separated by `-`:

```
cli{w}-soc{w}-acc{w}
```

When a parent axis is set to **High (3)**, its sub-index weights are appended, also separated by `-`:

```
cli3-soc2-acc2-ext{w}-geo{w}-sho{w}-hyd{w}   ← Climate = High
cli2-soc3-acc2-pov{w}-nut{w}                  ← Social = High
cli2-soc2-acc3-hea{w}-pow{w}-roa{w}           ← Access = High
```

**Examples:**

| Description | Combination |
|---|---|
| All Medium (default) | `cli2-soc2-acc2` |
| Access = High, children default | `cli2-soc2-acc3-hea2-pow2-roa2` |
| Climate = High, Extreme Heat child = High | `cli3-soc2-acc2-ext3-geo2-sho2-hyd2` |

---

## 6. Layer Hierarchy and Constraints

### 6.1 Parent Layer Constraint

Only **one** parent axis can be set to **High** at a time. When the user sets a parent to High, any previously High parent is automatically reset to Medium.

The same exclusivity applies to **Low**: only one parent can be Low at a time.

### 6.2 Child Sub-index Constraint

Sub-indices are visible only when their parent axis is set to **High**. Within each sibling group:

- Maximum **one** child can be set to **High**.
- Maximum **one** child can be set to **Low**.

Setting a child to High (or Low) automatically resets the previous sibling with that level to Medium.

### 6.3 State Management

```typescript
priorityLevels: { climate: 1|2|3, social: 1|2|3, access: 1|2|3 }  // defaults: 2
childPriorities: {
  heat: 1|2|3, geo: 1|2|3, shocks: 1|2|3, hydro: 1|2|3,  // climate children
  poverty: 1|2|3, nutritional: 1|2|3,                       // social children
  health: 1|2|3, power: 1|2|3, road: 1|2|3,               // access children
}  // all defaults: 2
```

Constraint logic is applied inside `setChildPriorities` / `setPriorityLevels` updater functions so the final persisted state is always valid.

---

## 7. File Selection Algorithm

```typescript
function generatePriorityPath(
  climate: 1|2|3, social: 1|2|3, access: 1|2|3,
  type: 'schools' | 'towers',
  kValue: 50 | 200 | 400,
  childPriorities?: { heat, geo, shocks, hydro, poverty, nutritional, health, power, road }
): string {

  let parts = `cli${climate}-soc${social}-acc${access}`;

  if (climate === 3 && childPriorities) {
    parts += `-ext${childPriorities.heat}-geo${childPriorities.geo}`
           + `-sho${childPriorities.shocks}-hyd${childPriorities.hydro}`;
  }
  if (social === 3 && childPriorities) {
    parts += `-pov${childPriorities.poverty}-nut${childPriorities.nutritional}`;
  }
  if (access === 3 && childPriorities) {
    parts += `-hea${childPriorities.health}-pow${childPriorities.power}-roa${childPriorities.road}`;
  }

  if (type === 'schools') {
    if (AVAILABLE_PRIORITY_FILES.includes(parts))
      return `/data/priority_school/schools_priority_index_${parts}.geojson`;
    else
      return '/data/priority_school/schools_priority_index_cli2-soc2-acc2.geojson'; // fallback
  } else {
    const combination = `K${kValue}_${parts}`;
    if (AVAILABLE_TOWER_PRIORITY_FILES.includes(combination))
      return `/data/priority_tower/optimal_towers_${combination}_EPSG4326.geojson`;
    else
      return `/data/priority_tower/optimal_towers_K${kValue}_cli2-soc2-acc2_EPSG4326.geojson`;
  }
}
```

---

## 8. Map Rendering Pipeline

### 8.1 Base Map

CARTO vector tiles via MapLibre GL JS. Two styles available (configurable in `MapContainer.tsx`):
- **Dark Matter** — dark background, suitable for heat/priority visualization
- **Positron** — light background, suitable for infrastructure overlays

### 8.2 School Layers

Rendered as MapLibre `symbol` layers using an SDF (Signed Distance Field) house icon. Color driven by `PRIORITY_IDX` via `interpolate → linear` expression. Visibility controlled by `setLayoutProperty('layer', 'visibility', ...)`.

### 8.3 Tower Layers

Existing towers: SVG pin icon rendered as `symbol` layer.
Optimal towers: same SVG icon with distinct color, sized proportionally.

### 8.4 Client-side Filtering

MapLibre `setFilter` expressions applied without re-fetching GeoJSON:

```javascript
// Connectivity filter
map.setFilter('priority-school-index', [
  'match', ['get', 'connectivity'],
  activeConnectivityValues, true, false
]);

// Index Selector threshold
map.setFilter('priority-school-index', [
  '>=', ['get', 'PRIORITY_IDX'], thresholdValue
]);
```

---

## 9. Data Schema

### 9.1 School Feature Properties

| Field | Type | Description |
|---|---|---|
| `School Name` | string | Official school name |
| `School Giga ID` | string | Unique GIGA identifier |
| `connectivity` | string | `connected` / `not_connected` / `unknown` |
| `electricity` | string | `yes` / `no` / `unknown` |
| `education_level` | string | `primary` / `secondary` / `tertiary` |
| `num_students` | number | Enrolled student count |
| `PRIORITY_IDX` | number | Composite priority score (0–100) |
| `CLIM_IDX` | number | Climate sub-score (0–100) |
| `SOC_IDX` | number | Social sub-score (0–100) |
| `ACC_IDX` | number | Accessibility sub-score (0–100) |
| `HeatIDX_school_100` | number | Extreme heat index (0–100) |

### 9.2 Tower Feature Properties

| Field | Type | Description |
|---|---|---|
| `cluster_id` | number | Cluster identifier |
| `num_schools` | number | Schools covered by this tower |
| `priority_score` | number | Aggregate priority of covered schools |

---

## 10. Filtering and Interaction

### 10.1 Index Selector

A continuous slider (0–100) filters the visible school layer by `PRIORITY_IDX`. Schools below the threshold are hidden via a MapLibre filter expression. The slider does not trigger a data reload.

### 10.2 Connectivity Filter

Three toggles: **Connected**, **Not Connected**, **Unknown**. Applied as a `match` filter on the `connectivity` property. Multiple values can be active simultaneously.

### 10.3 Additional Filters

- **Electricity**: `yes` / `no` / `unknown`
- **Education Level**: `primary` / `secondary` / `tertiary`

All filters compose with AND logic client-side.

---

## 11. Security

| Measure | Implementation |
|---|---|
| Authentication gate | Login modal with `localStorage` session; demo credentials `admin / giga2026` |
| Search engine exclusion | `<meta name="robots" content="noindex, nofollow">` in `index.html` |
| Source map suppression | `build.sourcemap: false` in `vite.config.ts` |
| Console removal | Terser `drop: ['console', 'debugger']` in production build |
| No external API keys | CARTO free tier requires no authentication |

**Note:** The login gate is a demo-only mechanism. For a production deployment with sensitive data, replace with a proper identity provider (OAuth 2.0 / OIDC).

---

## 12. Deployment

### 12.1 Netlify (Current)

Automatic builds from the main branch. Configuration in `netlify.toml`:

- Gzip and Brotli compression for GeoJSON assets (~46 MB raw → ~14 MB compressed)
- Security headers: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`
- SPA routing: all paths redirect to `index.html`

**Live URL:** https://moai-giga.netlify.app/

### 12.2 Docker

Multi-stage build: `node:20-alpine` (build) → `nginx:alpine` (serve).

```bash
docker build -t giga-maps .
docker run -p 8080:80 giga-maps
# → http://localhost:8080
```

### 12.3 Production Build Output

| Chunk | Gzipped size |
|---|---|
| MapLibre GL JS | ~267 KB |
| React + ReactDOM | ~45 KB |
| Application code | ~35 KB |

---

## 13. Testing

27 tests across 7 files (Vitest + React Testing Library):

| File | Tests | Scope |
|---|---|---|
| `App.test.tsx` | 4 | Auth gate, login flow |
| `useGeoJSON.test.ts` | 7 | Fetch, validation, error handling |
| `LoaderModal.test.tsx` | 3 | Render, GIGA logo presence |
| `Slider.test.tsx` | 4 | Range input, value display |
| `PrioritySelector.test.tsx` | 3 | 3 buttons, Low/Med/High labels |
| `KValueSelector.test.tsx` | 2 | K=50/200/400 buttons |
| `LoginModal.test.tsx` | 4 | Form validation, submit |

Run with: `npm test`

---

## 14. Delivery Checklist

| Item | Status |
|---|---|
| TypeScript strict mode — 0 errors | ✅ |
| ESLint — 0 errors, ≤40 warnings | ✅ |
| Prettier formatting | ✅ |
| 27/27 tests passing | ✅ |
| Production build completes without errors | ✅ |
| No `console.log` in bundle | ✅ |
| `noindex` meta tag present | ✅ |
| GeoJSON files match naming convention | ✅ |
| Priority constraint rules enforced (1 High per group) | ✅ |
| CARTO tiles load without CORS errors | ✅ |
| Responsive layout tested (1920 / 1366 / 1024 / 768 / 360px) | ✅ |
| Docker build succeeds | ✅ |
| Netlify deployment live | ✅ |
