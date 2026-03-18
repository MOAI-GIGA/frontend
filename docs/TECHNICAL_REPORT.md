# MOAI | GIGA — Technical Report

**Project:** School Connectivity Visualization Platform — Mozambique
**Client:** GIGA (UNICEF–ITU)
**Developer:** MOAI Analytics
**Version:** 1.3.0
**Date:** 2026-03-13
**Classification:** Internal — Client Delivery

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Component Model](#4-component-model)
5. [State Architecture](#5-state-architecture)
6. [Priority Index System](#6-priority-index-system)
7. [GeoJSON File Naming Convention](#7-geojson-file-naming-convention)
8. [Layer Hierarchy and Constraints](#8-layer-hierarchy-and-constraints)
9. [File Selection Algorithm](#9-file-selection-algorithm)
10. [Data Loading Strategy](#10-data-loading-strategy)
11. [Map Rendering Pipeline](#11-map-rendering-pipeline)
12. [Client-side Filtering](#12-client-side-filtering)
13. [Data Schema](#13-data-schema)
14. [Performance Optimizations](#14-performance-optimizations)
15. [Security](#15-security)
16. [Deployment](#16-deployment)
17. [Testing](#17-testing)
18. [Delivery Checklist](#18-delivery-checklist)

---

## 1. Executive Summary

MOAI | GIGA - Mozambique is a fully client-side single-page application (React 19 / TypeScript) that renders multi-dimensional school connectivity priority indices on an interactive WebGL map. Decision-makers configure relative weights across three analytical axes — Climate risk, Social vulnerability, and Infrastructure Accessibility — to generate a composite priority score (0–100) for each school. The optimal tower placement module surfaces recommended infrastructure locations based on those same weights.

The application has no backend dependencies at runtime: all geospatial data is served as pre-computed static GeoJSON files. No API keys are required for map tiles (CARTO free tier, no registration).

**Live URL:** https://giga.moaitech.space (primary) · https://moai-giga.netlify.app (Netlify)

---

## 2. System Architecture

### 2.1 High-level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (SPA)                            │
│                                                                 │
│  ┌──────────────┐    ┌────────────────────────────────────────┐ │
│  │   App.tsx    │    │          MapContainer.tsx              │ │
│  │  auth gate   │───▶│  state · layers · filters · rendering  │ │
│  │  lazy import │    └──────────────┬─────────────────────────┘ │
│  └──────────────┘                   │                           │
│                         ┌───────────┼───────────┐              │
│                         ▼           ▼           ▼              │
│                    Sidebar.tsx   Slider.tsx  ConnectivityFilter │
│                    (weights)     (threshold) (filters)          │
└─────────────────────────────────────────────────────────────────┘
         │                                        │
         ▼                                        ▼
  CARTO vector tiles                  public/data/*.geojson
  (dark-matter / positron)            (static, CDN-cached)
```

### 2.2 Data Flow

1. User configures priority weights in the Sidebar.
2. `MapContainer` calls `generatePriorityPath()` to resolve the correct GeoJSON filename from the weight combination.
3. The resolved URL is passed to `useGeoJSON`, which fetches and validates the file.
4. MapLibre GL renders the resulting `FeatureCollection` as a `symbol` layer using a pre-built color interpolation expression on `PRIORITY_IDX`.
5. All subsequent interactions (slider, connectivity filters, education filters) apply MapLibre `setFilter` expressions client-side without re-fetching data.

### 2.3 Directory Structure

```
giga-maps/
├── public/
│   ├── data/
│   │   ├── schools_climate_index.geojson    # Climate composite layer
│   │   ├── schools_social_index.geojson     # Social composite layer
│   │   ├── schools_access_index.geojson     # Accessibility composite layer
│   │   ├── towers_existing.geojson          # Existing tower infrastructure
│   │   ├── priority_school/                 # Pre-computed school priority variants
│   │   └── priority_tower/                  # Pre-computed tower placement variants
│   ├── icons/                               # SDF and SVG marker icons
│   └── img/                                 # GIGA, UNICEF, ITU, MOAI logos
├── src/
│   ├── components/
│   │   ├── Map/MapContainer.tsx             # ~1900 lines — core map logic
│   │   └── UI/                              # All UI components
│   ├── hooks/useGeoJSON.ts                  # GeoJSON loader hook
│   ├── types/geojson.ts                     # TypeScript interfaces
│   ├── test/                                # Vitest test suite
│   ├── App.tsx                              # Root with auth gating + lazy import
│   ├── main.tsx                             # React 19 entry point
│   └── index.css                            # Global styles + responsive breakpoints
├── netlify.toml                             # CDN headers, compression, routing
├── vite.config.ts                           # Build + test configuration
├── Dockerfile                               # Multi-stage production image
└── .gitattributes                           # LF line endings enforcement
```

---

## 3. Technology Stack

### 3.1 Runtime Dependencies

| Package | Version | Purpose |
|---|---|---|
| `react` | 19.2.0 | UI framework |
| `react-dom` | 19.2.0 | DOM renderer |
| `maplibre-gl` | 5.17.0 | WebGL map engine |
| `react-icons` | 5.5.0 | Icon library (sidebar) |

### 3.2 Development & Build

| Package | Version | Purpose |
|---|---|---|
| TypeScript | 5.9.3 | Static typing (strict mode) |
| Vite | 7.x | Build tool + dev server |
| `@vitejs/plugin-react` | — | React fast refresh |
| Tailwind CSS | 4.1.18 | Utility-first styling |
| ESLint (flat config) | 9.x | Linting |
| Prettier | 3.x | Code formatting |
| Vitest | 4.x | Test runner |
| `@testing-library/react` | 16.x | Component testing |
| `jsdom` | — | DOM simulation for tests |
| Terser | — | Production minification |

### 3.3 Map Tile Provider

CARTO basemaps are served via CDN, require no API key, and are free for internal / low-traffic usage:

| Style | Style JSON URL |
|---|---|
| Dark Matter | `https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json` |
| Positron | `https://basemaps.cartocdn.com/gl/positron-gl-style/style.json` |

> **Note on CORS:** The CARTO Voyager style (`carto.streets`) was removed in v1.3.0 due to CORS errors at zoom levels > 14 on the vector tile CDN endpoint. Dark Matter and Positron are unaffected.

---

## 4. Component Model

### 4.1 Component Hierarchy

```
App.tsx
└── MapContainer.tsx                  (all state lives here)
    ├── LoaderModal.tsx               (full-screen loading overlay)
    ├── LoginModal.tsx                (auth gate)
    ├── LogoutConfirmModal.tsx        (two-step logout)
    ├── InfoModal.tsx                 (in-app user guide)
    ├── ConnectedSchoolsBanner.tsx    (live connected-school count)
    ├── Sidebar.tsx                   (layer toggles + weight selectors)
    │   ├── PrioritySelector.tsx      (Low / Med / High buttons per axis)
    │   └── KValueSelector.tsx        (K=50 / K=200 / K=400 buttons)
    ├── Slider.tsx                    (Index Selector threshold, 0–100)
    ├── ConnectivityFilter.tsx        (connectivity + electricity + education filters)
    │   └── FilterPanel.tsx           (per-status toggle buttons)
    └── MapControls.tsx               (zoom, fit-bounds)
```

### 4.2 Component Responsibilities

| Component | Responsibility |
|---|---|
| `App.tsx` | Auth state via `localStorage`; lazy-imports `MapContainer` to keep initial bundle small |
| `MapContainer.tsx` | Single source of truth: MapLibre map instance, all layer state, GeoJSON paths, filter state |
| `Sidebar.tsx` | Renders layer tree with priority selectors; receives callbacks from `MapContainer` |
| `PrioritySelector.tsx` | Three-button group (Low / Med / High); stateless, driven by props |
| `KValueSelector.tsx` | Three-button group (50 / 200 / 400); stateless |
| `Slider.tsx` | Range input `0–100`; debounced via CSS transition; calls `onSliderChange` |
| `ConnectivityFilter.tsx` | Collapsible filter panel for connectivity, electricity, and education level |
| `useGeoJSON.ts` | Custom hook: `fetch` → validate → `useState`; exposes `{ data, loading, error, refetch }` |

---

## 5. State Architecture

All application state is centralised in `MapContainer.tsx`. No global store (Redux / Zustand) is used.

### 5.1 Key State Variables

```typescript
// Map instance (ref, not reactive)
const map = useRef<maplibregl.Map | null>(null);

// Layer configuration — flattened from AVAILABLE_LAYERS tree
const [activeLayers, setActiveLayers] = useState<LayerConfig[]>(() =>
  flattenLayers(AVAILABLE_LAYERS)
);

// Priority weights (defaults: all Medium)
const [priorityLevels, setPriorityLevels] = useState({
  climate: 2,   // 1=Low, 2=Medium, 3=High
  social: 2,
  access: 2,
});

// Sub-index weights (active only when parent = High)
const [childPriorities, setChildPriorities] = useState({
  heat: 2, geo: 2, shocks: 2, hydro: 2,   // Climate children
  poverty: 2, nutritional: 2,               // Social children
  health: 2, power: 2, road: 2,            // Access children
});

// Dynamic GeoJSON paths (resolved by generatePriorityPath)
const [priorityPath, setPriorityPath] = useState(
  '/data/priority_school/schools_priority_index-cli2_soc2_acc2.geojson'
);
const [towersPriorityPath, setTowersPriorityPath] = useState(
  '/data/priority_tower/optimal_towers_K50-cli2_soc2_acc2.geojson'
);

// Tower K-value
const [towerKValue, setTowerKValue] = useState<50 | 200 | 400>(50);

// Index Selector threshold (0–100)
const [sliderValue, setSliderValue] = useState<number>(0);

// Filter panels
const [connectivityFilters, setConnectivityFilters] = useState({
  connected: true, notConnected: true, unknown: true
});
const [electricityFilters, setElectricityFilters] = useState({
  electricityConnected: true, electricityNotConnected: true, electricityUnknown: true
});
const [educationFilters, setEducationFilters] = useState<{ [key: string]: boolean }>({});

// Map styles (index into mapStyles array)
const [currentMapStyle, setCurrentMapStyle] = useState(0);
const mapStyles = [
  'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
];
```

### 5.2 TypeScript Interfaces

```typescript
// geojson.ts — layer configuration used in AVAILABLE_LAYERS and activeLayers
export interface LayerConfig {
  id: string;
  name: string;
  description: string;
  color: string;
  dataPath: string;
  property: string;         // GeoJSON property used for color/filter
  visible: boolean;
  minValue: number;
  maxValue: number;
  group?: 'priority' | 'other';
  layer?: 'school' | 'tower' | 'other';
  priorityLevel?: 1 | 2 | 3;
  isPriorityLayer?: boolean;
  lockedBy?: string;        // ID of priority layer that locked this child
  parentId?: string;        // ID of parent layer
  children?: LayerConfig[];
  isIndependent?: boolean;  // If true, not locked by priority layers
  abbreviation?: string;    // 3-letter file-naming abbreviation (e.g. 'ext', 'geo')
  icon?: string;            // Icon identifier string
}
```

---

## 6. Priority Index System

### 6.1 Scale

All parent axes and child sub-indices use the same three-level ordinal scale:

| Level | Label | Meaning |
|---|---|---|
| `1` | **Low** | This dimension contributes less than average |
| `2` | **Medium** | Balanced contribution (default) |
| `3` | **High** | This dimension drives the priority calculation |

### 6.2 Parent Axes

| Axis | UI Label | Code | Sub-index IDs |
|---|---|---|---|
| Climate | Climate Index | `cli` | `ext`, `geo`, `sho`, `hyd` |
| Social | Social Index | `soc` | `pov`, `nut` |
| Accessibility | Accessibility Index | `acc` | `hea`, `pow`, `roa` |

### 6.3 Sub-indices

| Sub-index | Code | GeoJSON Property | Description |
|---|---|---|---|
| Extreme Heat | `ext` | `HEAT_IDX` | Heat-stress conditions |
| Geological Risk | `geo` | `GEO_IDX` | Landslide and seismic hazards |
| Shocks | `sho` | `SHOCK_IDX` | Cyclone and wildfire exposure |
| Hydro-climatic Risk | `hyd` | `HYDRO_IDX` | Flood, rainfall, drought |
| Poverty | `pov` | `POVERTY_IDX` | Socio-economic vulnerability |
| Nutritional | `nut` | `NUTRI_IDX` | Child malnutrition prevalence |
| Health | `hea` | `HEALTH_IDX` | Proximity to healthcare facilities |
| Power | `pow` | `POWER_IDX` | Proximity to power grid |
| Road | `roa` | `ACCESS_IDX` | Road network connectivity |

### 6.4 Color Gradient

Scores (0–100) are visualised with a continuous interpolated gradient:

| Score | Hex | Visual |
|---|---|---|
| 0 | `#7CCF35` | Green — low priority |
| 25 | `#FFDF20` | Yellow |
| 50 | `#FF8904` | Orange |
| 75 | `#E7180B` | Red |
| 100 | `#9F0712` | Dark red — highest priority |

Implemented as a MapLibre expression:

```javascript
const getColorExpression = (property: string) => [
  'interpolate', ['linear'],
  ['coalesce', ['get', property], 0],
  0,   '#7CCF35',
  25,  '#FFDF20',
  50,  '#FF8904',
  75,  '#E7180B',
  100, '#9F0712',
];
```

---

## 7. GeoJSON File Naming Convention

### 7.1 Separator Rules

Two separator characters are used:

- **`_`** (underscore) — separates sibling axes at the **same** hierarchy level (e.g. `cli2_soc2_acc2`, `ext2_geo2_sho2_hyd2`)
- **`-`** (dash) — separates the parent-level block from the child-level suffix (e.g. `cli3_soc2_acc2-ext2_geo2_sho2_hyd2`)

### 7.2 School Priority Files

```
public/data/priority_school/schools_priority_index-{combination}.geojson
```

Note the `-` (dash) between `index` and the combination string.

### 7.3 Tower Placement Files

```
public/data/priority_tower/optimal_towers_K{k}-{combination}.geojson
```

`{k}` is one of `50`, `200`, or `400` — representing the **total number of towers to install** across Mozambique, not a coverage radius. Note the `-` (dash) between the K-prefix and the combination string.

### 7.4 Combination String Format

**Base (parent axes only):**
```
cli{w}_soc{w}_acc{w}
```

**With sub-indices (appended when the parent is High = 3):**
```
cli3_soc2_acc2-ext{w}_geo{w}_sho{w}_hyd{w}   ← Climate = High
cli2_soc3_acc2-pov{w}_nut{w}                  ← Social = High
cli2_soc2_acc3-hea{w}_pow{w}_roa{w}           ← Access = High
```

Where `{w}` is `1`, `2`, or `3`.

### 7.5 Example Filenames

| Configuration | School File |
|---|---|
| All Medium (default) | `schools_priority_index-cli2_soc2_acc2.geojson` |
| Social = High | `schools_priority_index-cli2_soc3_acc2-pov2_nut2.geojson` |
| Access = High | `schools_priority_index-cli2_soc2_acc3-hea2_pow2_roa2.geojson` |
| Climate = High | `schools_priority_index-cli3_soc2_acc2-ext2_geo2_sho2_hyd2.geojson` |
| Climate High + Ext Heat High | `schools_priority_index-cli3_soc2_acc2-ext3_geo2_sho2_hyd2.geojson` |

Tower equivalents follow the same pattern: `optimal_towers_K50-cli2_soc2_acc2.geojson`, `optimal_towers_K200-cli2_soc3_acc2-pov2_nut2.geojson`, etc.

---

## 8. Layer Hierarchy and Constraints

### 8.1 Layer Tree

```
Priority Group (mutually exclusive with Secondary Group)
├── Priority School Index        (isPriorityLayer: true, layer: 'school')
└── Optimal Tower Network        (isPriorityLayer: true, layer: 'tower')

Secondary Group (visible when no priority layer is active)
├── Climate Index                (group: 'other', layer: 'school')
│   ├── Extreme Heat             (child, abbreviation: 'ext')
│   ├── Geological Risk          (child, abbreviation: 'geo')
│   ├── Shocks Index             (child, abbreviation: 'sho')
│   └── Hydro-climatic Risk      (child, abbreviation: 'hyd')
├── Social Index                 (group: 'other', layer: 'school')
│   ├── Poverty Index            (child, abbreviation: 'pov')
│   └── Nutritional Index        (child, abbreviation: 'nut')
├── Accessibility Index          (group: 'other', layer: 'school')
│   ├── Health Index             (child, abbreviation: 'hea')
│   ├── Power Index              (child, abbreviation: 'pow')
│   └── Road Accessibility       (child, abbreviation: 'roa')
└── Existing Towers              (isIndependent: true, layer: 'tower')
```

### 8.2 Parent Constraint Rules

Three invariants are enforced at all times across the parent axes (Climate, Social, Access):

1. **Max 1 HIGH** — At most one parent can be High. Setting a second to High resets the previous to Medium.
2. **Min 1 HIGH (except all-Medium)** — At least one parent must be High, unless **all three** are Medium. Setting Low is blocked if no other parent is already High.
3. **Never all LOW** — The state (1, 1, 1) is unreachable. Removing the last High (going to Medium) auto-resets any Low siblings to Medium, yielding the all-Medium (2, 2, 2) state.

**Valid parent states:**

| State | Example | Reason |
|---|---|---|
| All Medium | (2, 2, 2) | Exception — the only valid 0-High state |
| 1 High + rest Med/Low | (3, 2, 1), (3, 2, 2), (1, 3, 2) | Exactly 1 High present |

**Invalid parent states (auto-corrected):**

| State | Reason | Auto-correction |
|---|---|---|
| (3, 3, 2) | 2 Highs | Second High resets first to Medium |
| (2, 1, 2) | No High, not all Medium | LOW blocked (no High exists) |
| (1, 1, 1) | All Low | LOW blocked (no High exists) |

Enforced inside the `setPriorityLevels` updater:

```typescript
setPriorityLevels((prev) => {
  const newLevels = { ...prev, [priorityType]: level };
  const keys = Object.keys(newLevels) as Array<keyof typeof newLevels>;

  // Max 1 HIGH: reset other Highs to Medium
  if (level === 3) {
    for (const key of keys) {
      if (key !== priorityType && newLevels[key] === 3) newLevels[key] = 2;
    }
  }

  // LOW blocked if no other parent is HIGH
  if (level === 1) {
    const hasOtherHigh = keys.some(k => k !== priorityType && newLevels[k] === 3);
    if (!hasOtherHigh) return prev; // block
  }

  // MEDIUM: if no HIGH left, reset all LOWs → all-Medium state
  if (level === 2) {
    const hasHigh = keys.some(k => newLevels[k] === 3);
    if (!hasHigh) {
      for (const key of keys) {
        if (newLevels[key] === 1) newLevels[key] = 2;
      }
    }
  }

  return newLevels;
});
```

### 8.3 Child Constraint (Auto-adjust per Sibling Group)

Sub-indices are only editable when their parent axis is set to High. Unlike parents (which block forbidden selections), **children always accept the selection and auto-adjust siblings** to satisfy the constraints:

1. **Max 1 HIGH** — Setting a second child to High resets the previous one to Medium.
2. **Min 1 HIGH (except all-Medium)** — Setting Low when no sibling is High auto-promotes the first available sibling (preferring Medium over Low) to High.
3. **Never all LOW** — Removing the last High (going to Medium) auto-resets any Low siblings to Medium.

A warning banner is **not** shown for children — the UI always accepts the click and silently adjusts the group.

Sibling groups:

| Parent | Siblings |
|---|---|
| Climate | `heat`, `geo`, `shocks`, `hydro` |
| Social | `poverty`, `nutritional` |
| Access | `health`, `power`, `road` |

### 8.4 Sub-index Visibility

Child layers appear in the Sidebar only when their parent's `priorityLevel` equals `3`. This is evaluated in `Sidebar.tsx` by checking `priorityLevels[axis] === 3`.

---

## 9. File Selection Algorithm

`generatePriorityPath` is a `useCallback` with an empty dependency array — it is a pure function memoised once at mount. It builds the GeoJSON path directly from the current weight combination (no allow-list lookup).

### 9.1 Naming Pattern

The combination string uses two separator characters:

- **`_`** (underscore) — separates sibling axes at the same level (e.g. `cli2_soc2_acc2`, `ext2_geo2_sho2_hyd2`)
- **`-`** (dash) — separates parent-level parts from child-level suffixes (e.g. `cli3_soc2_acc2-ext2_geo2_sho2_hyd2`)

School files also use `-` between the filename prefix and the combination: `schools_priority_index-{combination}.geojson`.
Tower files use `_` between the prefix and the combination: `optimal_towers_{K-prefix}-{combination}.geojson`.

### 9.2 Implementation

```typescript
const generatePriorityPath = useCallback(
  (
    climate: number, social: number, access: number,
    type: 'schools' | 'towers',
    kValue: 50 | 200 | 400 = 50,
    childPriorities?: {
      heat?: number; geo?: number; shocks?: number; hydro?: number;
      poverty?: number; nutritional?: number;
      health?: number; power?: number; road?: number;
    }
  ) => {
    const buildCombination = (prefix?: string) => {
      let parts = `cli${climate}_soc${social}_acc${access}`;

      // Append sub-index weights when parent = High (3).
      // Fallback: if any child is Low but none is High → use all-medium children.
      if (climate === 3 && childPriorities) {
        const heat = childPriorities.heat ?? 2;
        const geo = childPriorities.geo ?? 2;
        const shocks = childPriorities.shocks ?? 2;
        const hydro = childPriorities.hydro ?? 2;
        const kids = [heat, geo, shocks, hydro];
        if (kids.includes(1) && !kids.includes(3)) {
          parts += `-ext2_geo2_sho2_hyd2`;           // fallback
        } else {
          parts += `-ext${heat}_geo${geo}_sho${shocks}_hyd${hydro}`;
        }
      }
      if (social === 3 && childPriorities) {
        const poverty = childPriorities.poverty ?? 2;
        const nutritional = childPriorities.nutritional ?? 2;
        const kids = [poverty, nutritional];
        if (kids.includes(1) && !kids.includes(3)) {
          parts += `-pov2_nut2`;                      // fallback
        } else {
          parts += `-pov${poverty}_nut${nutritional}`;
        }
      }
      if (access === 3 && childPriorities) {
        const health = childPriorities.health ?? 2;
        const power = childPriorities.power ?? 2;
        const road = childPriorities.road ?? 2;
        const kids = [health, power, road];
        if (kids.includes(1) && !kids.includes(3)) {
          parts += `-hea2_pow2_roa2`;                 // fallback
        } else {
          parts += `-hea${health}_pow${power}_roa${road}`;
        }
      }

      return prefix ? `${prefix}-${parts}` : parts;
    };

    if (type === 'schools') {
      const combination = buildCombination();
      return `/data/priority_school/schools_priority_index-${combination}.geojson`;
    } else {
      const combination = buildCombination(`K${kValue}`);
      return `/data/priority_tower/optimal_towers_${combination}.geojson`;
    }
  },
  []
);
```

### 9.3 Fallback Logic

When a child group contains a Low value but **no** High value (an invalid file-system combination), the function substitutes all-medium defaults for that group. This prevents 404s for weight combinations that have no pre-computed GeoJSON file.

### 9.4 Example Outputs

| Configuration | Generated path |
|---|---|
| All Medium (default) | `schools_priority_index-cli2_soc2_acc2.geojson` |
| Climate = High, children default | `schools_priority_index-cli3_soc2_acc2-ext2_geo2_sho2_hyd2.geojson` |
| Climate = High, Extreme Heat = High | `schools_priority_index-cli3_soc2_acc2-ext3_geo2_sho2_hyd2.geojson` |
| Social = High, Poverty = High | `schools_priority_index-cli2_soc3_acc2-pov3_nut2.geojson` |
| Towers K=200, Access = High | `optimal_towers_K200-cli2_soc2_acc3-hea2_pow2_roa2.geojson` |

---

## 10. Data Loading Strategy

Each static GeoJSON file is fetched independently via the `useGeoJSON` hook. Multiple hook instances run in parallel:

```typescript
// Six parallel fetches at mount
const { data: climateData }   = useGeoJSON('/data/schools_climate_index.geojson');
const { data: socialData }    = useGeoJSON('/data/schools_social_index.geojson');
const { data: accessData }    = useGeoJSON('/data/schools_access_index.geojson');
const { data: towersExistingData } = useGeoJSON('/data/towers_existing.geojson');

// These two change dynamically when priority weights change:
const { data: priorityData }      = useGeoJSON(priorityPath);
const { data: towersOptimalData } = useGeoJSON(towersPriorityPath);
```

### 10.1 useGeoJSON Hook

```typescript
const useGeoJSON = (url: string): UseGeoJSONReturn => {
  const [data, setData]     = useState<SchoolsGeoJSON | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError]   = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const geojson: SchoolsGeoJSON = await response.json();
    if (geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features))
      throw new Error('Invalid GeoJSON structure');

    setData(geojson);
  }, [url]);

  useEffect(() => { if (url) fetchData(); }, [fetchData, url]);

  return { data, loading, error, refetch: fetchData };
};
```

Content-type validation accepts `application/json`, `application/geo+json`, and `text/plain` to handle CDN variations.

---

## 11. Map Rendering Pipeline

### 11.1 Initialisation

MapLibre GL is initialised inside a `useEffect` that fires once after mount. The map container is a `useRef<HTMLDivElement>`:

```typescript
map.current = new maplibregl.Map({
  container: mapContainer.current,
  style: mapStyles[0],           // dark-matter by default
  center: [35.0, -17.0],         // Mozambique centroid
  zoom: 5.5,
  minZoom: 3,
  maxZoom: 18,
  attributionControl: false,
});
```

### 11.2 School Symbol Layer

Schools are rendered as a `symbol` layer using an SDF house icon loaded via `map.loadImage`:

```typescript
map.addLayer({
  id: `${layerId}-layer`,
  type: 'symbol',
  source: layerId,
  layout: {
    'icon-image': 'house-icon',
    'icon-size': ['interpolate', ['linear'], ['zoom'], 5, 0.3, 12, 0.6],
    'icon-allow-overlap': true,
  },
  paint: {
    'icon-color': getColorExpression(layer.property),
    'icon-opacity': 0.9,
  },
});
```

Color is driven by `getColorExpression(property)` which returns the five-stop `interpolate → linear` expression described in §6.4.

### 11.3 Tower Symbol Layers

- **Existing towers:** SVG pin icon, fixed white color, scaled by zoom.
- **Optimal towers:** Same SVG icon in a distinct accent color; the `PriorityIDX_tower_100` property drives opacity/size expression.

### 11.4 Style Switching

When the user toggles the base map style, all data sources and layers are re-added after the new style loads:

```typescript
map.current.setStyle(mapStyles[newStyleIndex]);
map.current.once('styledata', () => {
  // Re-add all icons, sources, and layers
  reloadAllLayers();
});
```

---

## 12. Client-side Filtering

All filtering operates on already-loaded GeoJSON data via MapLibre expressions. No network request is made when a filter changes.

### 12.1 Index Selector (Threshold Slider)

Applied as a `>=` numeric filter on the active layer's `property` field:

```javascript
map.setFilter(`${layerId}-layer`, [
  'all',
  ['has', layer.property],
  ['>=', ['get', layer.property], sliderValue],
]);
```

Tower layers (`existing-towers`, `optimal-tower-network`) are exempt from the slider filter.

### 12.2 Composite Filter (Connectivity + Electricity + Education + Slider)

All active filter dimensions are combined with `all` (AND logic). Each dimension uses `any` (OR logic) internally:

```javascript
// Composed filter structure
const finalFilter = [
  'all',
  // Slider threshold
  ['all', ['has', property], ['>=', ['coalesce', ['get', property], 0], sliderValue]],
  // Connectivity (OR across selected statuses)
  ['any',
    ['==', ['get', 'connectivity'], 'Yes'],
    ['==', ['get', 'connectivity'], 'No'],
  ],
  // Electricity
  ['any',
    ['==', ['get', 'electricity_availability'], 'Yes'],
  ],
  // Education level
  ['any',
    ['==', ['get', 'education_level'], 'primary'],
    ['==', ['get', 'education_level'], 'secondary'],
  ],
];
map.setFilter(`${layerId}-layer`, finalFilter);
```

If **no** options are selected for a dimension, that dimension is omitted from the filter entirely (show all).

### 12.3 Tower Coverage Masking

When the Optimal Tower Network is visible and covered-school IDs have been computed (via Haversine distance), uncovered schools in the Priority School Index layer are hidden:

```javascript
const notCoveredCondition = [
  '!', ['in', ['get', 'school_id_giga'], ['literal', coveredIdArray]]
];
finalFilter = ['all', ...allFilterConditions, notCoveredCondition];
```

---

## 13. Data Schema

### 13.1 GeoJSON Structure

All files follow standard GeoJSON FeatureCollection with CRS annotation:

```json
{
  "type": "FeatureCollection",
  "name": "schools_priority_index-cli2_soc2_acc2",
  "crs": {
    "type": "name",
    "properties": { "name": "urn:ogc:def:crs:OGC:1.3:CRS84" }
  },
  "features": [ ... ]
}
```

### 13.2 School Feature Properties

| Field | Type | Values | Description |
|---|---|---|---|
| `School Name` | string | — | Official school name |
| `School Giga ID` | string | UUID | Unique GIGA identifier |
| `Longitude` | number | — | WGS84 longitude |
| `Latitude` | number | — | WGS84 latitude |
| `Education Level` | string | primary / secondary / tertiary | School type |
| `Country ISO3 Code` | string | `MOZ` | ISO 3166-1 alpha-3 |
| `connectivity` | string | Yes / No / Unknown | Internet connectivity status |
| `electricity_availability` | string | Yes / No | Grid connection |
| `PRIORITY_IDX` | number | 0–100 | Composite priority score |
| `CLIM_IDX` | number | 0–100 | Climate composite sub-score |
| `SOC_IDX` | number | 0–100 | Social composite sub-score |
| `ACC_IDX` | number | 0–100 | Accessibility composite sub-score |
| `HEAT_IDX` | number | 0–100 | Extreme heat index |
| `GEO_IDX` | number | 0–100 | Geological risk index |
| `SHOCK_IDX` | number | 0–100 | Cyclone / wildfire exposure |
| `HYDRO_IDX` | number | 0–100 | Flood / drought index |
| `POVERTY_IDX` | number | 0–100 | Socio-economic vulnerability |
| `NUTRI_IDX` | number | 0–100 | Nutritional vulnerability |
| `HEALTH_IDX` | number | 0–100 | Healthcare proximity |
| `POWER_IDX` | number | 0–100 | Power grid proximity |
| `HeatIDX_school_100` | number | 0–100 | Legacy extreme heat field |

### 13.3 Tower Feature Properties (Optimal)

| Field | Type | Description |
|---|---|---|
| `cluster_id` | number | K-means cluster identifier |
| `num_schools` | number | Schools within Haversine coverage radius |
| `PriorityIDX_tower_100` | number | Aggregate priority of covered schools (0–100) |

---

## 14. Performance Optimizations

### 14.1 Bundle Size

Vite splits the bundle into three chunks to maximise parallel loading and cache reuse:

```typescript
// vite.config.ts
rollupOptions: {
  output: {
    manualChunks: {
      vendor: ['react', 'react-dom'],    // ~45 KB gzipped
      maplibre: ['maplibre-gl'],         // ~267 KB gzipped (WebGL engine, unavoidable)
    },
  },
},
```

MapLibre GL JS is inherently large (~1 MB raw) because it bundles the entire WebGL rendering engine. The gzipped size (~267 KB) is acceptable for a geospatial application; this is a fundamental constraint of client-side WebGL mapping.

### 14.2 GeoJSON Compression

`netlify.toml` sets `Content-Type: application/json` for all `.geojson` files, which triggers Netlify CDN's automatic gzip + Brotli compression:

```toml
[[headers]]
  for = "/data/priority_school/*.geojson"
  [headers.values]
    Content-Type  = "application/json; charset=utf-8"
    Cache-Control = "public, max-age=86400, stale-while-revalidate=604800"
```

Result: ~46 MB of raw GeoJSON served as ~14 MB across the wire (~70% reduction).

### 14.3 Caching Strategy

`Cache-Control: max-age=86400` (1 day fresh) with `stale-while-revalidate=604800` (serve stale for up to 7 days while revalidating in background). Priority files are pre-computed and static — long cache TTLs are safe.

### 14.4 Initial Load

`App.tsx` lazy-imports `MapContainer` so the auth modal renders immediately without waiting for the full map bundle:

```typescript
const MapContainer = lazy(() => import('./components/Map/MapContainer'));
```

---

## 15. Security

| Measure | Detail |
|---|---|
| Authentication gate | Login modal with `localStorage` session. Demo credentials: `admin / giga2026`. **Not suitable for sensitive data production environments.** |
| Robot exclusion | `<meta name="robots" content="noindex, nofollow">` in `index.html` |
| Source map suppression | `build.sourcemap: false` in production — source code not exposed in browser devtools |
| Console removal | `terserOptions.compress.drop_console: true` — no debug output in production bundle |
| `X-Frame-Options: DENY` | Prevents iframe embedding (clickjacking) |
| `X-Content-Type-Options: nosniff` | Prevents MIME-type sniffing |
| `Referrer-Policy: strict-origin-when-cross-origin` | Limits referrer leakage |
| `Permissions-Policy` | Disables geolocation, microphone, and camera access |
| No API keys | CARTO free tier requires no credentials; no secrets in the codebase |

**Threat model boundary:** This is an internal decision-support tool. The login gate prevents casual access but is not a cryptographic authentication mechanism. For a multi-user production deployment with PII or restricted data, replace `localStorage` auth with an OAuth 2.0 / OIDC provider.

---

## 16. Deployment

### 16.1 Netlify (Primary)

Automatic deployment from the `master` branch. Full `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to   = "/index.html"
  status = 200

[[headers]]
  for = "/data/*.geojson"
  [headers.values]
    Content-Type  = "application/json; charset=utf-8"
    Cache-Control = "public, max-age=86400, stale-while-revalidate=604800"

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options        = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy        = "strict-origin-when-cross-origin"
    Permissions-Policy     = "geolocation=(), microphone=(), camera=()"
```

### 16.2 Production Build Configuration

```typescript
// vite.config.ts (production)
{
  build: {
    sourcemap: false,
    minify: 'terser',
    chunkSizeWarningLimit: 1500,
    terserOptions: {
      compress: { drop_console: true, drop_debugger: true }
    },
    rollupOptions: {
      output: {
        manualChunks: { vendor: ['react', 'react-dom'], maplibre: ['maplibre-gl'] }
      }
    }
  }
}
```

### 16.3 Build Output

| Chunk | Raw size | Gzipped |
|---|---|---|
| `maplibre-[hash].js` | ~1.0 MB | ~267 KB |
| `vendor-[hash].js` | ~160 KB | ~45 KB |
| `index-[hash].js` | ~130 KB | ~35 KB |
| Total JS | ~1.3 MB | ~347 KB |

### 16.4 Docker

Multi-stage image: Node 20 Alpine for build, Nginx Alpine for serve.

```bash
docker build -t giga-maps .
docker run -p 8080:80 giga-maps
# → http://localhost:8080
```

SPA fallback routing configured in Nginx via `try_files $uri /index.html`.

---

## 17. Testing

27 tests across 7 files, using Vitest with jsdom environment and React Testing Library:

| File | Tests | What it covers |
|---|---|---|
| `App.test.tsx` | 4 | Auth gate renders login form; successful login shows map; logout clears session |
| `useGeoJSON.test.ts` | 7 | Successful fetch; HTTP error handling; malformed JSON; missing FeatureCollection type; refetch callback |
| `LoaderModal.test.tsx` | 3 | Overlay renders; GIGA logo present (`getByAltText('GIGA')`); hides when `isOpen=false` |
| `Slider.test.tsx` | 4 | Range input present; min/max attributes; value display; onChange callback |
| `PrioritySelector.test.tsx` | 3 | Three buttons rendered; labels are Low/Med/High; selected state applied |
| `KValueSelector.test.tsx` | 2 | Three buttons (50/200/400); selected state |
| `LoginModal.test.tsx` | 4 | Form fields present; empty submit blocked; valid credentials call onLogin |

Run: `npm test` · Coverage: `npm run test:coverage`

---

## 18. Delivery Checklist

| Item | Status | Notes |
|---|---|---|
| TypeScript — 0 errors (`tsc --noEmit`) | ✅ | Strict mode enabled |
| ESLint — 0 errors, ≤40 warnings | ✅ | ~35 warnings (within threshold) |
| Prettier — all files formatted | ✅ | LF line endings enforced via `.gitattributes` |
| 27/27 tests passing | ✅ | `npm test` |
| Production build — no errors | ✅ | `npm run build` |
| No `console.log` in production bundle | ✅ | Dropped by Terser |
| `noindex` meta tag present | ✅ | `index.html` |
| GeoJSON files follow naming convention | ✅ | `-` separator, `ext` prefix for extreme heat |
| Priority constraints enforced | ✅ | Exactly 1 High required (except all-Medium); Low blocked without a High; never all-Low — parents and children |
| CARTO tiles — no CORS errors | ✅ | Voyager removed; dark-matter + positron only |
| GeoJSON CDN compression active | ✅ | ~70% size reduction |
| Security headers in `netlify.toml` | ✅ | X-Frame, X-Content-Type, Referrer-Policy, Permissions-Policy |
| Docker image builds and runs | ✅ | `docker build -t giga-maps .` |
| Netlify deployment live | ✅ | https://giga.moaitech.space |
| Responsive layout (1920 / 1366 / 1024 / 768 / 360px) | ✅ | Tested at all breakpoints |
