# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
