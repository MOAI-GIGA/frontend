# GIGA Project Connect — Technical Specification & Delivery Report

---

| Field | Value |
|---|---|
| **Document title** | GIGA Project Connect — Technical Specification & Delivery Report |
| **Version** | 1.1.0 |
| **Date** | March 2026 |
| **Prepared by** | MOAI Analytics |
| **Prepared for** | GIGA (UNICEF–ITU) |
| **Status** | Final — Ready for Delivery |
| **Classification** | Confidential — Client Delivery |

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Project Context & Objectives](#2-project-context--objectives)
3. [System Architecture](#3-system-architecture)
4. [Technology Stack](#4-technology-stack)
5. [Data Layer Specification](#5-data-layer-specification)
6. [Feature Specifications](#6-feature-specifications)
7. [Performance Specifications](#7-performance-specifications)
8. [Security Assessment](#8-security-assessment)
9. [Quality Assurance](#9-quality-assurance)
10. [Deployment Specifications](#10-deployment-specifications)
11. [Legal & Licensing](#11-legal--licensing)
12. [Known Limitations & Recommendations](#12-known-limitations--recommendations)
13. [Delivery Checklist](#13-delivery-checklist)
14. [Appendix A — Full Dependency Manifest](#appendix-a--full-dependency-manifest)
15. [Appendix B — GeoJSON Layer Inventory](#appendix-b--geojson-layer-inventory)

---

## 1. Executive Summary

GIGA Project Connect — Mozambique is a geospatial intelligence web application developed by MOAI Analytics for GIGA (UNICEF–ITU). It enables decision-makers to visualize and prioritize school connectivity investments across Mozambique using multi-dimensional geospatial indices: climate risk, social vulnerability, and infrastructure access.

The application provides an interactive WebGL map with configurable priority weighting, optimal tower network planning across three total number of towers (K=50, K=200, K=400), multi-dimensional school filtering, and a responsive interface targeting both desktop and field tablet/smartphone use cases.

As of version 1.2.0 (February 2026), the application meets all production quality standards: TypeScript strict mode with zero compilation errors, 27 automated tests passing, a containerized deployment pipeline, and professional documentation. It is deployed on Netlify at https://moai-giga.netlify.app/ and is ready for client handoff https://giga.moaitech.space.

---

## 2. Project Context & Objectives

### 2.1 Background

The GIGA initiative, a joint project of UNICEF and ITU, aims to connect every school in the world to the internet. In Mozambique, thousands of schools lack reliable connectivity due to a combination of geographic, infrastructure, climatic, and socio-economic factors.

This platform was developed to support GIGA's field teams and decision-makers in:
- Identifying schools most in need of connectivity based on composite priority indices
- Planning optimal tower network expansion for maximum school coverage
- Communicating data-driven investment priorities to stakeholders

### 2.2 Scope

This document covers the frontend application only. The GeoJSON geospatial data (schools, towers, indices) was computed on the backend (with its corresponding documentation) and delivered as static files. The frontend consumes this data as read-only.

### 2.3 Stakeholders

| Role | Entity |
|---|---|
| Client | GIGA (UNICEF–ITU) |
| Developer | MOAI Analytics |
| Data provider | GIGA / MOAI Analytics |
| End users | GIGA field analysts, connectivity planning teams |

---

## 3. System Architecture

### 3.1 Application Type

Single-Page Application (SPA) built with React 19 and TypeScript. All rendering is client-side. There is no backend API, no database, and no server-side logic. All geospatial data is served as static GeoJSON files.

### 3.2 High-Level Architecture

```
Browser
  └─ React SPA (MapLibre GL WebGL canvas + React UI overlay)
       ├─ Authentication gate (localStorage session)
       ├─ GeoJSON loader (useGeoJSON hook → fetch → validate)
       ├─ Map engine (MapLibre GL JS — WebGL)
       └─ UI layer (React components over the map canvas)
```

### 3.3 Component Hierarchy

```
App.tsx
  ├─ LoginModal          — authentication gate
  ├─ InfoModal           — help and documentation
  └─ MapContainer.tsx    — root map component (owns all state)
       ├─ LoaderModal                — loading overlay during data fetch
       ├─ Sidebar                   — layer toggles, priority/K selectors
       │   ├─ PrioritySelector      — weight level 1–5 per index axis
       │   └─ KValueSelector        — coverage radius 50/200/400 km
       ├─ ConnectivityFilter        — multi-section school filter panel
       │   └─ FilterPanel           — per-status toggle buttons
       ├─ Slider                    — Index threshold (0–100)
       ├─ MapControls               — zoom, fit-bounds, style toggle
       ├─ Tooltip                   — school detail popup on hover
       ├─ ConnectedSchoolsBanner    — real-time connected school count
       └─ LogoutConfirmModal        — two-step logout confirmation
```

### 3.4 State Management

The application uses React local state exclusively. There is no global state manager (Redux, Zustand, or similar). All state is co-located in `MapContainer.tsx` and passed down as props to child components.

Key state variables in `MapContainer.tsx`:
- `layerVisibility` — record of layer IDs to boolean visibility
- `priorityWeights` — `{cli, soc, acc}` each 1–5
- `kValue` — `50 | 200 | 400`
- `filterState` — connectivity, electricity, education level filters
- `heatThreshold` — number 0–100
- `mapStyle` — dark / light / streets
- `hoveredSchool` — `SchoolFeature | null`
- `isLoading` — boolean

### 3.5 Data Flow

```
1. MapContainer mounts
2. useGeoJSON fetches each GeoJSON file (fetch API, no external dependencies)
3. On load complete: isLoading → false, LoaderModal dismissed
4. MapLibre GL adds sources and layers to WebGL context
5. User interactions (filter/priority/K changes) re-evaluate layer
   filter expressions and data-driven style expressions in place —
   no re-fetch, no re-mount of the map
```

Filter and style changes are applied via MapLibre GL's runtime API (`map.setFilter()`, `map.setPaintProperty()`), not by re-rendering the React tree. The WebGL canvas is persistent across all interactions.

---

## 4. Technology Stack

### 4.1 Runtime Dependencies

| Package | Version | License | Purpose |
|---|---|---|---|
| `react` | 19.2.0 | MIT | UI framework |
| `react-dom` | 19.2.0 | MIT | DOM renderer |
| `maplibre-gl` | 5.17.0 | BSD-2-Clause | WebGL map engine |
| `tailwindcss` | 4.1.18 | MIT | Utility-first CSS framework |
| `@tailwindcss/postcss` | 4.1.18 | MIT | Tailwind PostCSS plugin |
| `postcss` | 8.5.6 | MIT | CSS transformation pipeline |
| `autoprefixer` | 10.4.24 | MIT | CSS vendor prefixing |
| `react-icons` | 5.5.0 | MIT | Icon components (SVG) |
| `@types/maplibre-gl` | 1.13.2 | MIT | TypeScript types for MapLibre |

### 4.2 Development & Build Tools

| Package | Version | License | Purpose |
|---|---|---|---|
| `typescript` | 5.9.3 | Apache-2.0 | Type-safe JavaScript superset |
| `vite` | 7.2.4 | MIT | Build tool and dev server |
| `@vitejs/plugin-react` | 5.1.1 | MIT | React Fast Refresh for Vite |
| `@tailwindcss/vite` | 4.1.18 | MIT | Tailwind Vite integration |
| `terser` | 5.46.0 | BSD-3-Clause | Production JS minification |
| `eslint` | 9.39.1 | MIT | Static code analysis |
| `typescript-eslint` | 8.46.4 | MIT | TypeScript ESLint rules |
| `eslint-plugin-react-hooks` | 7.0.1 | MIT | React hooks linting rules |
| `eslint-plugin-react-refresh` | 0.4.24 | MIT | HMR boundary linting |
| `eslint-plugin-prettier` | 5.5.5 | MIT | Prettier as ESLint rule |
| `eslint-config-prettier` | 10.1.8 | MIT | Disable conflicting ESLint rules |
| `prettier` | 3.8.1 | MIT | Opinionated code formatter |
| `vitest` | 4.0.18 | MIT | Unit test framework |
| `@testing-library/react` | 16.3.2 | MIT | React component testing |
| `@testing-library/jest-dom` | 6.9.1 | MIT | DOM assertion matchers |
| `@testing-library/user-event` | 14.6.1 | MIT | User interaction simulation |
| `jsdom` | 28.1.0 | MIT | DOM environment for tests |
| `@types/react` | 19.2.5 | MIT | TypeScript types for React |
| `@types/react-dom` | 19.2.3 | MIT | TypeScript types for React DOM |
| `@types/node` | 24.10.1 | MIT | TypeScript types for Node.js |
| `globals` | 16.5.0 | MIT | Global variables for ESLint |

### 4.3 Runtime Environment Requirements

| Requirement | Minimum |
|---|---|
| Node.js | ≥ 18.0.0 (LTS) |
| npm | ≥ 9.0.0 |
| Browser | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ |
| WebGL | WebGL 1.0 support required (standard on all modern browsers) |

### 4.4 TypeScript Configuration

- **Target:** ES2022
- **Strict mode:** enabled (includes `strictNullChecks`, `noImplicitAny`, `noUnusedLocals`, `noUnusedParameters`)
- **Module:** ESNext with bundler module resolution
- **JSX transform:** `react-jsx` (no React import needed in components)
- **Project references:** separate configs for app and Node.js (vite.config.ts)

---

## 5. Data Layer Specification

### 5.1 Data Model

All geospatial data is stored as static GeoJSON files served from the `public/data/` directory. Files are loaded at runtime via the browser `fetch` API. No data is sent to any external server.

**Coordinate reference system:** WGS 84 (EPSG:4326) for all files.

**GeoJSON structure:**
```json
{
  "type": "FeatureCollection",
  "crs": {
    "type": "name",
    "properties": { "name": "urn:ogc:def:crs:OGC:1.3:CRS84" }
  },
  "features": [ ... ]
}
```

### 5.2 Base Layer Files

| File | Geometry | Size | Description |
|---|---|---|---|
| `schools_climate_index.geojson` | Point | ~6.3 MB | Extreme Heat Index and climate risk per school |
| `schools_social_index.geojson` | Point | ~6.2 MB | Social vulnerability composite index per school |
| `schools_access_index.geojson` | Point | ~6.4 MB | Infrastructure access index per school |
| `towers_existing.geojson` | Point | ~2.3 MB | Existing telecommunications tower locations |

### 5.3 School Feature Properties Schema

Each school point feature exposes the following properties:

| Property | Type | Description |
|---|---|---|
| `School Name` | string | Official school name |
| `connectivity` | `"Yes" \| "No" \| "Unknown"` | Internet connectivity status |
| `electricity` | `"Yes" \| "No" \| "Unknown"` | Electricity availability |
| `education_level` | string | School education level (primary, secondary, etc.) |
| `num_students` | number | Total enrolled students |
| `HeatIDX_school_100` | number | Extreme Heat Index (normalized 0–100) |
| `PIschool_100` | number | Priority Index — composite score (normalized 0–100) |
| `cli_index` | number | Climate sub-index contribution |
| `soc_index` | number | Social sub-index contribution |
| `acc_index` | number | Access sub-index contribution |
| *(additional sub-indices)* | number | Health, geography, poverty, nutrition, etc. (variant-dependent) |

### 5.4 Priority Index Methodology

The Priority Index (`PIschool_100`) is a weighted composite of three primary axes:

- **Climate (`cli`)** — Extreme heat exposure, climate vulnerability
- **Social (`soc`)** — Population density, poverty rate, nutritional status
- **Access (`acc`)** — Road infrastructure, power grid distance, geographic isolation

Each axis is assigned a weight level from 1 to 5 by the user via `PrioritySelector`. The corresponding pre-computed GeoJSON file for that weight combination is loaded and displayed. The 8 school priority variants represent the most analytically relevant weight combinations identified by GIGA.

Extended variants include sub-index breakdowns for: extreme heat (`hea`), geological (`geo`), shocks (`sho`), hydrology (`hyd`), poverty (`pov`), nutrition (`nut`), health (`hea`), road access (`roa`), power infrastructure (`pow`).

### 5.5 Tower Network Optimization

Optimal tower placement files represent the minimum set of tower locations that maximize school coverage within a given calculated radius:

- **K=50** — Maximum tower density for 50 total towers
- **K=200** — Maximum tower density for 200 total towers
- **K=400** — Maximum tower density for 400 total towers

The 27 tower variants (9 per K-value) correspond to the same weight combinations as the school priority layers.

**Filename pattern:** `optimal_towers_K{50|200|400}_{weights}_EPSG4326.geojson`

---

## 6. Feature Specifications

### 6.1 Map Engine

- **Library:** MapLibre GL JS 5.17.0 (open-source fork of Mapbox GL JS)
- **Renderer:** WebGL (hardware-accelerated)
- **Base styles:** Dark (default) / Light — toggled via `MapControls` (not available yet)
- **Tile source:** CARTO free vector tiles (`basemaps.cartocdn.com`) — no API key required, CDN-hosted, requires internet access
- **Styles:** `dark-matter` (default) / `positron`
- **Camera:** Center on Mozambique at application load, fit-bounds control available
- **Interactions:** Pan, zoom (wheel/pinch), click for tooltip lock

### 6.2 Priority Index System

The user selects a weight level (1–5) for each of the three axes (Climate, Social, Access) via `PrioritySelector` components in the sidebar. The application dynamically loads the corresponding pre-computed GeoJSON file matching the selected weight combination. Color graduation is applied as a continuous data-driven expression from green (low priority) through yellow to red (high priority).

### 6.3 Tower Network Optimization

The user selects a K-value (50/200/400) via the `KValueSelector`. Combined with the active priority weight combination, the application loads the corresponding optimal tower placement file. Towers are rendered as SVG icons on the map. Coverage radius circles are displayed and shows new schools connected.

### 6.4 Filter System

`ConnectivityFilter` provides three independent filter sections:

| Filter | Options |
|---|---|
| Connectivity status | Connected / Not Connected / Unknown (multi-select) |
| Electricity availability | Yes / No / Unknown (multi-select) |
| Education level | Primary / Primary and Secondary / Unknown (multi-select) |

Filters apply client-side via MapLibre GL `setFilter()` expressions. No data re-fetch is required. All filter combinations are supported simultaneously.

Additionally, the `Slider` component controls a Index threshold (0–100). Schools with a Index value below the threshold are excluded from the rendered layer.

### 6.5 Layer Management

The `Sidebar` component exposes toggles for:
- Each base layer (Climate, Social, Access indices)
- Existing towers layer
- Priority school layer (controlled by weight selectors)
- Priority tower layer (controlled by K-value selector)

Layers are organized with parent-child hierarchy for grouped toggling (e.g., toggling the "Priority" parent hides both the school and tower priority layers).

### 6.7 Connected Schools Banner

`ConnectedSchoolsBanner` displays a real-time count of schools with `connectivity === "Yes"` visible in the current map view, updated as layers and filters change.

### 6.8 Authentication

Access to the application is controlled by a login gate (`LoginModal`). Credentials are validated client-side. The session is persisted in `localStorage` under keys `giga-auth` and `giga-user`. Logout is confirmed via `LogoutConfirmModal`.

**Important:** This is a demo-grade authentication mechanism suitable for a restricted internal tool. See Section 8 (Security Assessment) for a full discussion.

---

## 7. Performance Specifications

### 7.1 Build Output

| Chunk | Contents | Purpose |
|---|---|---|
| `vendor.[hash].js` | React 19, React DOM | Framework runtime, long-term cache |
| `maplibre.[hash].js` | MapLibre GL JS | Map engine, long-term cache |
| `index.[hash].js` | Application code | Main bundle |
| `index.[hash].css` | Compiled Tailwind + custom styles | Stylesheet |

- Minifier: Terser (production) / esbuild (development)
- `console.log` and `debugger` statements stripped from production bundles
- Source maps disabled in production
- Build time: ~9–10 seconds on mid-range hardware

### 7.2 Static Asset Sizes

Total GeoJSON data payload: ~46 MB (39 files). Files are loaded on demand as the user activates layers — not all at startup. Base layers (~21 MB) are loaded at initialization. Priority layers are deferred until selected.

### 7.3 Rendering Performance

WebGL rendering via MapLibre GL JS provides hardware-accelerated tile and vector layer rendering at 60 fps on supported hardware. Performance degrades gracefully to 30 fps on lower-end devices.

No React re-renders are triggered by pan, zoom, or hover events — all interactions are handled within the MapLibre GL canvas context. React re-renders are only triggered by filter changes and layer visibility toggles.

### 7.4 Responsive Design Breakpoints

| Breakpoint | Target |
|---|---|
| 1920px | Large desktop / presentation display |
| 1366px | Standard laptop |
| 1024px | Tablet landscape / small laptop |
| 768px | Tablet portrait |
| 480px | Large phone landscape |
| 360px | Small phone portrait |

The map canvas is full-viewport. UI panels (sidebar, filters) are collapsible on smaller screens.

---

## 8. Security Assessment

### 8.1 Authentication Model

The application implements client-side authentication using hardcoded credentials compared in the browser. This model is appropriate for a **restricted internal tool** that is:
- Protected from public discovery via `noindex, nofollow` meta tag
- Not linked from any public web page
- Used by a small, known group of internal GIGA analysts

**Risk classification:** Low — for this use case and data sensitivity level.

**Credentials:** Default credentials (`admin` / `giga2026`) are defined in `LoginModal.tsx` and documented in `README.md`. These should be changed before sharing the deployment URL with a broader audience.

### 8.2 Data Exposure

All application data (GeoJSON files) is served as static public assets. Anyone with the application URL can access the data directly via known file paths (e.g., `/data/schools_climate_index.geojson`) without authenticating.

**Risk classification:** Low — the data contains school infrastructure indices, not personally identifiable information (PII). School names and locations are not sensitive under standard data protection regulations.

**No personal data is collected.** The application does not:
- Track users or collect analytics
- Store cookies (session stored in `localStorage` only)
- Transmit any data to a backend server
- Log or retain any user activity

### 8.3 Production Hardening Applied

| Measure | Status |
|---|---|
| `noindex, nofollow` meta tag | Applied |
| Source maps disabled in production | Applied |
| `console.log` / `debugger` removed | Applied (Terser) |
| No external analytics or tracking scripts | Confirmed |
| No exposed API keys in source | Confirmed |
| TypeScript strict mode (no implicit `any`) | Applied |

### 8.4 Threat Model

| Threat | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Unauthorized access to tool | Medium | Low | Login gate + noindex |
| Direct GeoJSON data access | High | Low | Data is infrastructure indices, not PII |
| XSS via tooltip content | Low | Medium | React's default JSX escaping; no `dangerouslySetInnerHTML` |
| Credential brute force | Low | Low | Demo environment, no rate limiting needed |
| Source code disclosure | Low | Low | Source maps disabled; production bundle minified |

### 8.5 Recommendations for Production Hardening

If the scope of the tool expands (more users, more sensitive data, public-facing deployment), the following measures are recommended:

1. Move authentication to a backend service with hashed passwords and session tokens
2. Add HTTP security headers: `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`
3. Enforce HTTPS at the server/CDN level
4. Add access logging and monitoring
5. Implement proper session expiration

---

## 9. Quality Assurance

### 9.1 Test Suite

| File | Tests | Coverage |
|---|---|---|
| `App.test.tsx` | 4 | Auth flow, login/logout, localStorage |
| `useGeoJSON.test.ts` | 7 | Fetch, validation, HTTP errors, refetch |
| `LoginModal.test.tsx` | 4 | Render, inputs, form submit, close |
| `Slider.test.tsx` | 4 | Render, input change, callback, min/max |
| `PrioritySelector.test.tsx` | 3 | Render, level selection, onChange |
| `KValueSelector.test.tsx` | 2 | Render, K-value onChange |
| `LoaderModal.test.tsx` | 3 | Open/closed states, spinner presence |
| **Total** | **27** | **27/27 passing** |

Framework: Vitest 4.0.18 with jsdom environment. Coverage provider: v8 with lcov output.

### 9.2 Static Analysis

| Check | Configuration | Result |
|---|---|---|
| TypeScript (`tsc -b --noEmit`) | Strict mode, ES2022 target | 0 errors |
| ESLint (`eslint . --max-warnings 0`) | Flat config, TS + React Hooks + Prettier | 0 errors, 40 warnings |
| Prettier (`prettier --check`) | Print width 100, single quotes, LF | All files formatted |

The 40 ESLint warnings are accepted as-is (primarily `no-explicit-any` and `no-unused-vars` in test stubs and type-bridging code). Zero warnings policy is enforced at the error level.

### 9.3 Code Quality Gates

The following must pass before any merge to `master`:

```bash
npm run typecheck        # 0 TypeScript errors
npm run lint             # 0 ESLint errors
npm run format:check     # All files Prettier-formatted
npm test                 # 27/27 tests passing
npm run build            # Production build succeeds
```

---

## 10. Deployment Specifications

### 10.1 Netlify (Current Production)

| Property | Value |
|---|---|
| Platform | Netlify |
| Live URL | https://moai-giga.netlify.app/ |
| Config file | `netlify.toml` |
| Build command | `npm run build` |
| Publish directory | `dist/` |
| Branch | `master` (auto-deploy on push) |
| Node.js version | 18.x (Netlify default) |

No environment variables are required. The application has no runtime configuration.

**netlify.toml configures:**
- SPA routing redirect (`/* → /index.html`)
- GeoJSON `Content-Type: application/json` — triggers automatic gzip + Brotli compression on Netlify's CDN (~70% size reduction: ~46 MB → ~14 MB transferred)
- `Cache-Control: max-age=86400, stale-while-revalidate=604800` for all GeoJSON files
- Security headers: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`

### 10.2 Docker

A multi-stage Dockerfile is provided for containerized deployment:

```
Stage 1 (build):  node:20-alpine
  - npm ci --ignore-scripts
  - npm run build → dist/

Stage 2 (serve):  nginx:alpine
  - Copy dist/ → /usr/share/nginx/html
  - SPA fallback: try_files $uri $uri/ /index.html
  - Expose port 80
```

```bash
docker build -t giga-maps .
docker run -p 8080:80 giga-maps
# Application available at http://localhost:8080
```

The Docker image contains only the compiled static assets and nginx. No Node.js, no source code, no development dependencies.

### 10.3 Environment Requirements (Self-hosted)

For deployment outside of Netlify, the following are required:

| Requirement | Value |
|---|---|
| Web server | Any static file server (nginx, Apache, Caddy, Netlify, Vercel, S3+CloudFront) |
| HTTPS | Strongly recommended |
| SPA routing | Server must return `index.html` for all paths (not just `/`) |
| Internet access | Required for CARTO tile CDN (base map tiles) |
| Port | 80 (Docker) or any port for custom deployment |

---

## 11. Legal & Licensing

### 11.1 Project License

This software is released under the **MIT License**.

```
MIT License
Copyright © 2025–2026 MOAI Analytics · GIGA UNICEF–ITU

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
```

Full license text: [LICENSE](LICENSE)

### 11.2 Third-Party License Summary

All third-party dependencies are distributed under permissive open-source licenses compatible with the MIT project license. No GPL, LGPL, AGPL, or copyleft-licensed dependencies are used.

| License | Dependencies |
|---|---|
| MIT | React, React DOM, Tailwind CSS, PostCSS, Autoprefixer, react-icons, Vite, ESLint, Prettier, Vitest, Testing Library, jsdom, TypeScript ESLint, globals |
| BSD-2-Clause | MapLibre GL JS |
| BSD-3-Clause | Terser |
| Apache-2.0 | TypeScript |

A complete dependency manifest including transitive dependencies is provided in Appendix A.

### 11.3 MapLibre GL JS

MapLibre GL JS (BSD-2-Clause) is the open-source, community-maintained fork of Mapbox GL JS, created after Mapbox changed to a proprietary license in 2021. Its use carries no commercial licensing obligations. The BSD-2-Clause license requires inclusion of the original copyright notice in distributions — this is satisfied by the presence of the `LICENSE` files within `node_modules/maplibre-gl/`.

### 11.4 Map Tiles

The application uses **CARTO** hosted vector map tiles (`basemaps.cartocdn.com`). CARTO basemaps are free for public and commercial use with no API key, no account registration, and no published usage limits. Two styles are available: `dark-matter` (default dark visualization) and `positron` (clean light). The `voyager` (streets) style was removed due to CORS restrictions on the `carto.streets` vector tileset at high zoom levels. Tile URLs are hardcoded in `MapContainer.tsx`.

### 11.5 Data Rights & Attribution

All logos in `public/img/` are trademarks of their respective organizations:

| Logo file | Organization |
|---|---|
| `giga_logo.png`, `isotipo_giga.png` | GIGA Initiative |
| `logo_unicef.png`, `isotipo_unicef.png` | UNICEF |
| `isotipo_itu.png` | ITU (International Telecommunication Union) |
| `moai_logo.jpg`, `isotipo_moai.png` | MOAI Analytics |

These logos are used with permission for this specific project and may not be redistributed independently.

### 11.6 Intellectual Property

The application source code (all TypeScript/TSX, CSS, configuration files) is the work product of MOAI Analytics, developed for GIGA under contract.

### 11.7 Data Protection & Privacy

This application does not process personal data as defined under GDPR (EU Regulation 2016/679) or equivalent national legislation:

- **No personal data is collected** from end users beyond the authentication session stored in `localStorage`
- **School location data** is infrastructure data not linked to identifiable natural persons
- **No cookies** are set (only `localStorage` for session persistence)
- **No analytics tracking** (no Google Analytics, Hotjar, or similar)
- **No data transmission** to external servers

GDPR Article 4 definitions do not apply to infrastructure geospatial data of this nature. No Data Processing Agreement (DPA) is required for this application's operation.

---

## 12. Known Limitations & Recommendations

### 12.1 Recommended Next Steps

Listed in order of recommended priority:

**Short term (before broader rollout):**

1. **GeoJSON compression** — ~~Resolved~~ — configured via `netlify.toml` (gzip/Brotli, ~46 MB → ~14 MB transferred)
2. **Add error monitoring** — Integrate Sentry (or equivalent) to capture runtime errors in production

**Medium term:**

4. **Backend authentication** — Replace client-side credential check with a lightweight backend (e.g., Netlify Identity, Auth0, or a simple JWT service) for stronger access control
5. **Content Security Policy headers** — Add CSP, X-Frame-Options, and other HTTP security headers via `netlify.toml` or nginx config
6. **WCAG 2.1 AA audit** — Commission an accessibility audit, particularly for the map interaction patterns which are keyboard/screen reader challenging by nature

**Long term:**

7. **Data API** — Replace static GeoJSON files with a lightweight geospatial API (e.g., PostGIS + pg_tileserv, or a GeoParquet endpoint) to support dynamic queries and avoid full-file downloads
8. **Tile-based rendering** — For large datasets, convert to MVT (Mapbox Vector Tiles) for progressive loading

---

## Appendix A — Full Dependency Manifest

### Production Dependencies (direct)

| Package | Version | License |
|---|---|---|
| `@tailwindcss/postcss` | 4.1.18 | MIT |
| `@types/maplibre-gl` | 1.13.2 | MIT |
| `autoprefixer` | 10.4.24 | MIT |
| `maplibre-gl` | 5.17.0 | BSD-2-Clause |
| `postcss` | 8.5.6 | MIT |
| `react` | 19.2.0 | MIT |
| `react-dom` | 19.2.0 | MIT |
| `react-icons` | 5.5.0 | MIT |
| `tailwindcss` | 4.1.18 | MIT |

### Development Dependencies (direct)

| Package | Version | License |
|---|---|---|
| `@eslint/js` | 9.39.1 | MIT |
| `@tailwindcss/vite` | 4.1.18 | MIT |
| `@testing-library/jest-dom` | 6.9.1 | MIT |
| `@testing-library/react` | 16.3.2 | MIT |
| `@testing-library/user-event` | 14.6.1 | MIT |
| `@types/node` | 24.10.1 | MIT |
| `@types/react` | 19.2.5 | MIT |
| `@types/react-dom` | 19.2.3 | MIT |
| `@vitejs/plugin-react` | 5.1.1 | MIT |
| `eslint` | 9.39.1 | MIT |
| `eslint-config-prettier` | 10.1.8 | MIT |
| `eslint-plugin-prettier` | 5.5.5 | MIT |
| `eslint-plugin-react-hooks` | 7.0.1 | MIT |
| `eslint-plugin-react-refresh` | 0.4.24 | MIT |
| `globals` | 16.5.0 | MIT |
| `jsdom` | 28.1.0 | MIT |
| `prettier` | 3.8.1 | MIT |
| `terser` | 5.46.0 | BSD-3-Clause |
| `typescript` | 5.9.3 | Apache-2.0 |
| `typescript-eslint` | 8.46.4 | MIT |
| `vite` | 7.2.4 | MIT |
| `vitest` | 4.0.18 | MIT |

*Transitive dependency count: ~500 packages. Full manifest available in `package-lock.json`.*

---

## Appendix B — GeoJSON Layer Inventory

### Base Layers (4 files)

| File | Size |
|---|---|
| `data/schools_climate_index.geojson` | ~6.3 MB |
| `data/schools_social_index.geojson` | ~6.2 MB |
| `data/schools_access_index.geojson` | ~6.4 MB |
| `data/towers_existing.geojson` | ~2.3 MB |

### Priority School Layers (8 files)

| File | Weight combination |
|---|---|
| `priority_school/schools_priority_index_cli3_soc3_acc3.geojson` | Equal weights (3/3/3) |
| `priority_school/schools_priority_index_cli3_soc3_acc5_hea3_pow3_roa3.geojson` | Access-heavy + sub-indices |
| `priority_school/schools_priority_index_cli3_soc5_acc3_pov3_nut3.geojson` | Social-heavy + poverty/nutrition |
| `priority_school/schools_priority_index_cli5_soc3_acc3_hea3_geo3_sho3_hyd3.geojson` | Climate-heavy + full sub-indices (equal) |
| `priority_school/schools_priority_index_cli5_soc3_acc3_hea5_geo3_sho3_hyd3.geojson` | Climate-heavy + elevated health |
| `priority_school/schools_priority_index_cli5_soc3_acc3_hea3_geo5_sho3_hyd3.geojson` | Climate-heavy + elevated geography |
| `priority_school/schools_priority_index_cli5_soc3_acc3_hea3_geo3_sho5_hyd3.geojson` | Climate-heavy + elevated shortage |
| `priority_school/schools_priority_index_cli5_soc3_acc3_hea3_geo3_sho3_hyd5.geojson` | Climate-heavy + elevated hydrology |

### Priority Tower Layers (27 files)

**K=50 (9 files)**

| File |
|---|
| `priority_tower/optimal_towers_K50_cli3_soc3_acc3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K50_cli3_soc3_acc5_hea3_pow3_roa3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K50_cli3_soc5_acc3_pov3_nut3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K50_cli5_soc3_acc3_hea3_geo3_sho3_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K50_cli5_soc3_acc3_hea5_geo3_sho3_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K50_cli5_soc3_acc3_hea3_geo5_sho3_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K50_cli5_soc3_acc3_hea3_geo3_sho5_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K50_cli5_soc3_acc3_hea3_geo3_sho3_hyd5_EPSG4326.geojson` |
|

**K=200 (9 files)**

| File |
|---|
| `priority_tower/optimal_towers_K200_cli3_soc3_acc3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K200_cli3_soc3_acc5_hea3_pow3_roa3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K200_cli3_soc3_acc5_hea3_pow3_roa3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K200_cli3_soc5_acc3_pov3_nut3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K200_cli5_soc3_acc3_hea3_geo3_sho3_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K200_cli5_soc3_acc3_hea5_geo3_sho3_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K200_cli5_soc3_acc3_hea3_geo5_sho3_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K200_cli5_soc3_acc3_hea3_geo3_sho5_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K200_cli5_soc3_acc3_hea3_geo3_sho3_hyd5_EPSG4326.geojson` |

**K=400 (9 files)**

| File |
|---|
| `priority_tower/optimal_towers_K400_cli3_soc3_acc3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K400_cli3_soc3_acc5_hea3_pow3_roa3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K400_cli3_soc5_acc3_pov3_nut3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K400_cli5_soc3_acc3_hea3_geo3_sho3_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K400_cli5_soc3_acc3_hea5_geo3_sho3_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K400_cli5_soc3_acc3_hea3_geo5_sho3_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K400_cli5_soc3_acc3_hea3_geo3_sho5_hyd3_EPSG4326.geojson` |
| `priority_tower/optimal_towers_K400_cli5_soc3_acc3_hea3_geo3_sho3_hyd5_EPSG4326.geojson` |

---

*Document prepared by MOAI Analytics for GIGA (UNICEF–ITU) — March 2026*
