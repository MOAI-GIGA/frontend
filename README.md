# MOAI | GIGA - Mozambique  — School Connectivity Visualization

> Geospatial intelligence platform for mapping school connectivity and optimal tower network expansion in Mozambique.

**Client:** GIGA (UNICEF–ITU) · **Developer:** MOAI Analytics · **License:** MIT

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Data Layer](#data-layer)
- [Environment & Deployment](#environment--deployment)
- [Docker](#docker)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

MOAI | GIGA - Mozambique enables decision-makers to visualize and prioritize school connectivity investments by rendering multi-dimensional geospatial indices — climate risk, social vulnerability, infrastructure access — on an interactive WebGL map. The platform calculates optimal tower placement using configurable priority weights and K-values (50 / 200 / 400 total towers to install).

---

## Features

| Category | Detail |
|---|---|
| **Interactive Map** | WebGL rendering via MapLibre GL with dark/light/streets base styles |
| **Priority Index System** | Configurable weights across Climate, Social, and Access axes (levels Low / Medium / High) |
| **Tower Network Optimization** | K=50, K=200, and K=400 total towers to install with Haversine distance calculations |
| **Multi-filter Panel** | Filter schools by connectivity status, electricity availability, and education level |
| **Index Selector** | Threshold slider (0–100) with color gradient visualization |
| **Layer Management** | Toggle individual layers or groups with parent-child hierarchy |
| **Rich Tooltips** | School detail cards with all index values and color-coded indicators |
| **Responsive Design** | Optimized breakpoints for desktop (1920px), laptop (1366px), tablet (1024px), and mobile (768px–360px) |
| **Authentication** | Simple login gate with localStorage persistence |

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | React | 19.2.0 |
| Language | TypeScript | 5.9.3 |
| Build Tool | Vite | 7.x |
| Map Engine | MapLibre GL JS | 5.17.0 |
| Styling | Tailwind CSS | 4.1.18 |
| Icons | react-icons | 5.5.0 |
| Linting | ESLint (flat config) | 9.x |
| Formatting | Prettier | 3.x |
| Testing | Vitest + React Testing Library | — |

---

## Architecture

```
src/
├── components/
│   ├── Map/
│   │   └── MapContainer.tsx         # Core map component — layers, icons, interactions
│   └── UI/
│       ├── Sidebar.tsx              # Layer toggle panel with priority/K-value selectors
│       ├── ConnectivityFilter.tsx   # Multi-section filter (connectivity, electricity, education)
│       ├── FilterPanel.tsx          # Connectivity status toggle buttons
│       ├── Slider.tsx               # Heat index threshold slider
│       ├── Tooltip.tsx              # School detail popup
│       ├── MapControls.tsx          # Zoom, fit-bounds, style toggle
│       ├── LoginModal.tsx           # Authentication modal
│       ├── LoaderModal.tsx          # Loading overlay
│       ├── PrioritySelector.tsx     # Priority level selector (Low / Medium / High)
│       └── KValueSelector.tsx       # Tower K-value selector (50/200/400)
├── hooks/
│   └── useGeoJSON.ts               # Async GeoJSON loader with validation
├── types/
│   └── geojson.ts                   # SchoolProperties, LayerConfig, FilterState
├── App.tsx                          # Root component with auth gating
├── main.tsx                         # Entry point
└── index.css                        # Global styles + responsive breakpoints
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### Installation

```bash
git clone <repository-url>
cd giga-maps
npm install
```

### Development

```bash
npm run dev
# → http://localhost:5173
```

### Default Credentials

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `giga2026` |

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Type-check + production build |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint (zero-warning policy) |
| `npm run lint:fix` | Auto-fix ESLint issues |
| `npm run format` | Format source files with Prettier |
| `npm run format:check` | Check formatting without modifying |
| `npm run typecheck` | Run TypeScript compiler checks |
| `npm test` | Run test suite with Vitest |
| `npm run test:coverage` | Generate coverage report |

---

## Project Structure

```
giga-maps/
├── public/
│   ├── data/
│   │   ├── priority_school/         # School priority GeoJSON variants
│   │   ├── priority_tower/          # Tower placement GeoJSON variants (K50 / K200 / K400)
│   │   ├── schools_climate_index.geojson
│   │   ├── schools_social_index.geojson
│   │   ├── schools_access_index.geojson
│   │   └── towers_existing.geojson
│   ├── icons/                       # SVG icons (house, tower)
│   └── img/                         # Logos and favicon
├── src/                             # Application source (see Architecture)
├── eslint.config.js                 # ESLint flat config
├── .prettierrc                      # Prettier configuration
├── vite.config.ts                   # Vite build config with production optimizations
├── tsconfig.json                    # TypeScript project references
├── Dockerfile                       # Multi-stage production build
├── .dockerignore                    # Docker build exclusions
└── package.json
```

---

## Data Layer

All geospatial data is served as static GeoJSON files from `public/data/`.

### Base Layers

| File | Description |
|---|---|
| `schools_climate_index.geojson` | Climate risk index per school |
| `schools_social_index.geojson` | Social vulnerability index per school |
| `schools_access_index.geojson` | Infrastructure access index per school |
| `towers_existing.geojson` | Existing tower locations |

### Priority Layers

Generated from combinations of parent axes — climate (`cli`), social (`soc`), access (`acc`) — and their sub-indices, each weighted at **Low (1)**, **Medium (2)**, or **High (3)**. Axes and sub-indices are separated with `-`:

- **School Priority**: `priority_school/schools_priority_index_cli{w}-soc{w}-acc{w}[...].geojson`
- **Tower Optimal Placement**: `priority_tower/optimal_towers_K{50|200|400}_cli{w}-soc{w}-acc{w}[...].geojson`

Sub-indices appear only when their parent reaches **High (3)**: `ext`, `geo`, `sho`, `hyd` for Climate; `pov`, `nut` for Social; `hea`, `pow`, `roa` for Access.

**Constraint rules:**
- Maximum **one** parent axis can be set to High at a time.
- Maximum **one** sub-index within a sibling group can be set to High at a time.
- The same exclusivity applies to Low (1).

### School Properties

Each school feature includes: `School Name`, `School Giga ID`, `connectivity`, `electricity`, `education_level`, `num_students`, `PRIORITY_IDX` (0–100 composite score), `CLIM_IDX`, `SOC_IDX`, `ACC_IDX`, and individual sub-index fields.

---

## Environment & Deployment

### Netlify (Current)

The application is deployed on Netlify with automatic builds from the main branch.

**Live URL:** https://moai-giga.netlify.app/

### Production Build

```bash
npm run build
# Output: dist/
```

The production build applies:
- Terser minification with `console.log` and `debugger` removal
- Vendor chunk splitting (React, MapLibre)
- Source maps disabled
- `noindex` meta tag for search engine exclusion

---

## Docker

```bash
# Build
docker build -t giga-maps .

# Run
docker run -p 8080:80 giga-maps
# → http://localhost:8080
```

See [Dockerfile](Dockerfile) for the multi-stage build configuration (Node 20 Alpine → Nginx Alpine).

---

## Contributing

1. Create a feature branch from `main`
2. Follow the existing code style (enforced by ESLint + Prettier)
3. Run `npm run lint && npm run format:check` before committing
4. Ensure `npm run build` completes without errors
5. Submit a pull request with a clear description

---

## License

[MIT](LICENSE) — Copyright © 2025–2026 MOAI Analytics · GIGA UNICEF–ITU
