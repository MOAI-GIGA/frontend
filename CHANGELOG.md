# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.0] — 2026-03-13

### Added
- `.gitattributes` with `* text=auto eol=lf` to prevent CRLF recurrence.
- K=400 tower placement dataset.

### Changed
- **Priority scale reduced from 1–5 to 1–3** (Low / Medium / High) across all parent axes and sub-indices.
- **GeoJSON file naming convention updated**: parent and child axes now separated by `-` instead of `_`; extreme heat renamed from `hea` to `ext`; K-value prefix now uses `K{n}_` before the weight string.
- **Tower K-values extended**: added K=400 variant alongside K=50 and K=200; K represents total towers to install (not coverage radius).
- **Exclusive constraint — parents**: exactly one parent axis must be High at all times; the only exception is the all-Medium state. Setting Low is blocked unless another parent is already High. Removing the last High auto-resets any Low siblings to Medium.
- **Exclusive constraint — siblings**: same invariants (exactly one High or all-Medium) but Low is never blocked — instead the system auto-promotes the first available sibling to High. Removing the last High resets Lows to Medium.
- **Constraint warning banner**: amber notification appears when a parent-level action is blocked (e.g., setting Low without a High); auto-dismisses after 3 seconds.
- `PrioritySelector` component updated to render three buttons (Low / Med / High) instead of five.
- `generatePriorityPath` updated to use `-` separator and new `ext` prefix for extreme heat.
- State defaults changed from level 3 to level 2 (Medium) for all parent and child priorities.
- Child sub-indices now expand when parent reaches High (3) instead of level 5.
- `InfoModal` updated to reflect 3-level priority system and K=50/200/400 options.
- Removed CARTO Voyager map style (CORS issues at high zoom); retained dark-matter and positron.

### Fixed
- Non-composited CSS animation warnings: `transition: all` replaced with explicit properties on `.logout-button`, `.info-button`, `.map-control-button`.
- Empty block statement lint error in `MapContainer.tsx`.
- CRLF line endings in `MapContainer.tsx` and `vite.config.ts`; added `.gitattributes` to enforce LF.

## [1.2.0] — 2026-02-27

### Added
- Comprehensive test suite: 27 tests across 7 files (Vitest + React Testing Library + jsdom).
- Docker multi-stage production image (Node 20 Alpine → Nginx Alpine) with SPA fallback routing.
- Prettier formatting pipeline with `.prettierrc` and `.prettierignore`.
- ESLint Prettier plugin integration and custom rule configuration.
- Development scripts: `format`, `format:check`, `typecheck`, `test`, `test:watch`, `test:coverage`.
- `LogoutConfirmModal` component with two-step logout confirmation UX.
- `ConnectedSchoolsBanner` component displaying real-time connected school count.
- `InfoModal` component with contextual help and usage documentation.

### Changed
- ESLint migrated to flat config format (`eslint.config.js`) with TypeScript and Prettier plugins.
- Vite build config: Terser minification, vendor chunk splitting (React, MapLibre), source maps disabled in production.
- All source code comments translated from Spanish to English.
- `README.md` rewritten with full architecture, deployment, and developer documentation.
- `CHANGELOG.md` created following Keep a Changelog 1.1.0 format.

### Fixed
- React 19 anti-pattern: `setState` inside `useEffect` replaced with lazy initializer in `App.tsx`.
- React 19 anti-pattern: `Date.now()` in `useRef` replaced with `useEffect` initialization in `MapContainer.tsx`.
- Verbose `console.log` statements removed from all production source files.

### Security
- Source maps disabled in production to prevent source code exposure via browser DevTools.
- `console.log` and `debugger` statements dropped from production bundles via Terser.
- `noindex, nofollow` meta tag added to `index.html` to prevent search engine crawling.

## [1.1.0] — 2026-02-19

### Added
- Optimal Tower Network Expansion layers with K=50, K=200, and K=400 number of towers.
- 27 tower placement GeoJSON variants across all K-value and weight combinations.
- Multi-section filter panel: electricity availability, education level.
- Responsive layout with explicit breakpoints: 1920px, 1366px, 1024px, 768px, 480px, 360px.
- `KValueSelector` component (K=400).

## [1.0.0] — 2025-07-18

### Added
- Interactive WebGL map powered by MapLibre GL JS with dark, light, and streets base styles.
- Priority School Index layer with configurable Climate, Social, and Access weights (levels 1–5).
- Optimal Tower Network Expansion layer with K=50 and K=200 coverage radii.
- Haversine distance calculation for tower-school coverage analysis.
- 8 school priority GeoJSON variants across weight combinations.
- Climate Index, Social Index, and Access Index base layers with color-interpolated rendering.
- Multi-section filter panel: connectivity status, electricity availability, education level.
- Heat Index threshold slider (0–100) with color gradient visualization.
- Layer management sidebar with parent-child hierarchy and toggle-all support.
- Rich school detail tooltips with all index values, connectivity metadata, and color-coded indicators.
- Authentication gate with `localStorage` session persistence.
- House (SDF) and tower SVG icon rendering with dynamic coloring.
- Loading overlay with minimum display duration for perceived performance.
- `PrioritySelector` component (levels 1–5 per index axis).
- `KValueSelector` component (K=50 / K=200).
- `ConnectivityFilter` component (multi-section filter panel).
- `FilterPanel` component (per-status toggle buttons).
- `Slider` component (Index threshold).
- `MapControls` component (zoom, fit-bounds, style toggle).
- `LoginModal` component (authentication).
- `LoaderModal` component (loading overlay).

### Security
- Hardcoded credentials gated behind login modal (demo environment).