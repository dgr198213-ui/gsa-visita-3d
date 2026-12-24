# GSA Visita 3D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an expanded, responsive 3D warehouse showroom for GSA with seven explorable storage-system zones, driven by scroll and direct navigation.

**Architecture:** Port the existing React/TypeScript/Three.js/GSAP demo into this standalone repository, then separate zone metadata, scene geometry, camera journey, and UI presentation. Use procedural geometry and typed data; retain an accessible non-WebGL fallback.

**Tech Stack:** React 19, TypeScript, Three.js, GSAP + ScrollTrigger, Vite/TanStack Start (preserve the source project's existing build setup).

**Spec:** `docs/superpowers/specs/2026-12-24-gsa-visita-3d-design.md`

## Global Constraints
- Keep the repository `dgr198213-ui/gsa-visita-3d` as the sole source of truth; do not depend on Lovable credits or runtime.
- Preserve the original scroll-controlled camera experience and responsive layout.
- All geometry and dimensions are illustrative, never engineering validation.
- Do not publish load capacities, certified tolerances, structural calculations, or compliance claims.
- Prefer procedural geometry and `THREE.InstancedMesh` for repeated parts.
- Dispose GPU resources explicitly; do not introduce backend, authentication, or personal data.

## Review Focus
- WebGL unavailable or context lost: retain meaningful zone content and navigation.
- Reduced-motion preference: replace continuous camera motion with discrete stage transitions.
- Narrow viewport/mobile touch: keep text, navigation, hotspots and camera readable and operable.
- Direct navigation/hash or rapid repeated navigation: camera, active zone, progress and content remain synchronized.
- Large repeated geometry/long session: avoid runaway draw calls and GPU resource leaks.

---

### Task 1: Port the approved demo into the standalone repository

**Files:**
- Create: project source and configuration files from the inspected Lovable source snapshot.
- Create: `README.md`
- Create: `.gitignore`
- Create: `docs/source-provenance.md`
- Test: existing project test suite and build scripts.

**Interfaces:**
- Produces a runnable baseline with the same demo behavior and no Lovable runtime dependency.
- Preserve source components and scene modules as the starting point; do not redesign the UI in this task.

- [ ] Step 1: Add a baseline smoke test that asserts the visit page mounts and the five original journey stages are present.
- [ ] Step 2: Run the test and confirm it fails before the source is ported.
- [ ] Step 3: Port the inspected source snapshot and its required configuration/assets; record the source snapshot ref in `docs/source-provenance.md`.
- [ ] Step 4: Set project metadata and scripts for local development; remove Lovable-only integration where it is not required by the app.
- [ ] Step 5: Run `npm install`, `npm run build`, `npm run lint`, and `npm test`; fix baseline failures.
- [ ] Step 6: Commit as `chore: port original GSA 3D visit demo`.

### Task 2: Define typed storage-system catalogue and explanatory content

**Files:**
- Create: `src/data/storageSystems.ts`
- Create: `src/data/storageSystems.test.ts`
- Modify: `src/experience/journey.ts` (or replace with typed journey data if the ported app warrants it).

**Interfaces:**
- Export `StorageSystemId` as the seven literal IDs: `conventional`, `compact`, `cantilever`, `dynamic`, `mezzanine`, `picking`, `automated`.
- Export `StorageSystem` with `id`, `number`, `name`, `shortName`, `summary`, `operation`, `applications`, `components`, `considerations`, `hotspots`.
- Export `storageSystems: readonly StorageSystem[]` in the order specified by the design document.

- [ ] Step 1: Write tests asserting exactly seven unique IDs, stable order, non-empty descriptions, and at least one hotspot per system.
- [ ] Step 2: Run the catalogue tests and confirm they fail before implementation.
- [ ] Step 3: Implement typed Spanish-language content for all seven systems; distinguish drive-in/drive-through and transelevador/miniload/shuttle accurately.
- [ ] Step 4: Add tests that forbid numeric load capacities and unqualified claims of normative compliance in the authored catalogue copy.
- [ ] Step 5: Run catalogue tests and lint; commit as `feat: add typed GSA storage system catalogue`.

### Task 3: Expand the procedural warehouse into seven visual zones

**Files:**
- Create: `src/experience/systems/` builders for conventional, compact, cantilever, dynamic, mezzanine, picking and automated systems.
- Modify: `src/experience/warehouse.ts`
- Create: `src/experience/warehouse.test.ts` (pure layout/zone metadata tests where feasible).

**Interfaces:**
- Each builder exports a function accepting a `THREE.Group` parent and a typed zone layout, returning named hotspot anchors.
- Warehouse factory exports `createWarehouse(renderer): { scene, zoneAnchors, dispose }`.
- Zone anchor positions use world-space `[x, y, z]` tuples and stable hotspot IDs matching Task 2.

- [ ] Step 1: Write tests for seven unique zone placements, non-overlapping zone bounds, and stable anchor IDs.
- [ ] Step 2: Run layout tests and confirm failure before implementation.
- [ ] Step 3: Define a larger floor plan with seven distinct areas, safe visual aisles and a continuous central route.
- [ ] Step 4: Implement recognizable procedural geometry for each storage family using shared materials and instancing for repeated members.
- [ ] Step 5: Return hotspot anchors linked to visible components; avoid placing markers on hidden or unrelated geometry.
- [ ] Step 6: Implement complete disposal for created instanced meshes, geometries, materials and textures.
- [ ] Step 7: Run tests, build and lint; commit as `feat: build seven-zone GSA warehouse showroom`.

### Task 4: Connect camera journey, navigation, hotspots and system cards

**Files:**
- Modify: `src/experience/WarehouseScene.tsx`
- Modify: `src/experience/Visit.tsx`
- Create: `src/components/StorageSystemPanel.tsx`
- Create: `src/components/ZoneNavigation.tsx`
- Modify: `src/styles.css`
- Create/modify: relevant interaction tests.

**Interfaces:**
- `WarehouseScene` consumes `onProgress(progress: number)`, `onZoneChange(zoneId: StorageSystemId)`, `onHotspot(hotspotId: string)`, and `reduced: boolean`.
- `ZoneNavigation` consumes active zone and `onSelect(zoneId)`.
- `StorageSystemPanel` consumes a `StorageSystem` and close callback.

- [ ] Step 1: Write tests that selecting a zone updates active content and that selecting a hotspot opens the matching explanation.
- [ ] Step 2: Run tests and confirm failure before wiring interactions.
- [ ] Step 3: Define seven camera viewpoints and target points aligned with the zone layout; interpolate safely between adjacent zones.
- [ ] Step 4: Synchronize scroll progress, active zone, stage copy, direct navigation and hotspot visibility.
- [ ] Step 5: Implement keyboard-operable zone navigation, visible focus states, Escape-to-close panels and reduced-motion behavior.
- [ ] Step 6: Implement mobile layout and touch-friendly hotspot/panel behavior.
- [ ] Step 7: Add WebGL fallback that still exposes all seven zones and their explanations.
- [ ] Step 8: Run tests, lint and build; commit as `feat: add seven-zone interactive showroom navigation`.

### Task 5: Quality, documentation and release readiness

**Files:**
- Modify: `README.md`
- Create: `docs/quality-checklist.md`
- Modify: app metadata and page title/description where present.

**Interfaces:**
- No new runtime API; this task verifies the shipped experience and documents operating procedures.

- [ ] Step 1: Add tests for reduced motion, fallback content, and route/page smoke behavior.
- [ ] Step 2: Run `npm run build`, `npm run lint`, and `npm test`; record exact outcomes.
- [ ] Step 3: Manually inspect desktop and mobile layouts, all seven zones, direct navigation, scroll synchronization, keyboard access and WebGL fallback.
- [ ] Step 4: Inspect `renderer.info` during navigation and confirm geometry/material/texture disposal on unmount.
- [ ] Step 5: Document local setup, scripts, architecture, publication options (GitHub Pages/Vercel), and the illustrative/non-engineering disclaimer.
- [ ] Step 6: Commit as `docs: document GSA showroom validation and release`.
