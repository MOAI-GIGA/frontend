# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] — 2026-03-13

### Changed

- **Priority scale reduced from 1–5 to 1–3** (Low / Medium / High) across all parent axes and sub-indices
- **GeoJSON file naming convention updated**: parent and child axes now separated by `-` instead of `_`; extreme heat renamed from `hea` to `ext`; K-value prefix now uses `K{n}_` before the weight string
- **Tower K-values extended**: added K=400 variant alongside K=50 and K=200; K represents total towers to install (not coverage radius)
- **Exclusive constraint — parents**: only one parent axis (Climate, Social, Access) can be set to High at a time; selecting High on one resets any previous High to Medium
- **Exclusive constraint — siblings**: within each sub-index group, only one child can be set to High at a time; same rule applies to Low
- `PrioritySelector` component updated to render three buttons (Low / Med / High) instead of five
- `generatePriorityPath` updated to use `-` separator and new `ext` prefix for extreme heat
- State defaults changed from level 3 to level 2 (Medium) for all parent and child priorities
- Child sub-indices now expand when parent reaches High (3) instead of level 5
- InfoModal updated to reflect 3-level priority system and K=50/200/400 options
- Removed CARTO Voyager map style (CORS issues at high zoom); retained dark-matter and positron

### Fixed

- Non-composited CSS animation warnings: `transition: all` replaced with explicit properties on `.logout-button`, `.info-button`, `.map-control-button`
- Empty block statement lint error in `MapContainer.tsx`
- CRLF line endings in `MapContainer.tsx` and `vite.config.ts`; added `.gitattributes` to enforce LF

### Added

- `.gitattributes` with `* text=auto eol=lf` to prevent CRLF recurrence
- K=400 tower placement dataset

## [1.0.0] — 2025-07-18

### Added

- Interactive WebGL map powered by MapLibre GL JS with dark base style
- Priority School Index layer with configurable Climate, Social, and Access weights (levels 1–5)
- Optimal Tower Network Expansion layer with K=50 and K=200 coverage radii
- Haversine distance calculation for tower-school coverage analysis
- Climate Index, Social Index, and Access Index base layers
- Multi-section filter panel: connectivity status, electricity availability, education level
- Heat Index threshold slider (0–100) with color gradient visualization
- Layer management sidebar with parent-child hierarchy and toggle-all support
- Rich school tooltips with index values, connectivity metadata, and color indicators
- Responsive layout with breakpoints for desktop, laptop, tablet, and mobile (1366px, 1024px, 768px, 480px, 360px)
- Authentication gate with localStorage session persistence
- House (SDF) and tower SVG icon rendering with dynamic coloring
- Loading overlay with minimum display duration for perceived performance
- Production build optimizations: terser minification, console removal, vendor chunk splitting
- ESLint flat config with Prettier integration
- Dockerfile for containerized deployment (Node 20 Alpine → Nginx Alpine)
- README with architecture documentation and deployment guide

### Security

- `noindex` meta tag to prevent search engine indexing
- Source maps disabled in production builds
- Hardcoded credentials gated behind login modal (demo environment only)
