# Procedencia de la demo

La demo visual inicial se desarrolló en Lovable, proyecto `252e1d51-b13d-478b-a7df-1b2865ed8e7f`, snapshot de origen `6054322576138d86f8b0b3ba6e19edc57f1f8e4f`.

Se revisaron los módulos principales `package.json`, `src/experience/warehouse.ts`, `src/experience/WarehouseScene.tsx`, `src/experience/journey.ts`, `src/experience/Visit.tsx`, `src/styles.css`, `README.md`, `roadmap.md` y `AGENTS.md`.

**Decisión de portabilidad:** se conserva el stack central (React, TypeScript, Three.js y GSAP), pero se crea una implementación independiente y reducida en lugar de copiar todo el scaffolding TanStack/shadcn de Lovable. El diseño original se usa como referencia funcional; esta rama no modifica el proyecto Lovable.
