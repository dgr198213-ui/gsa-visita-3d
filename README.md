# GSA Visita 3D

Showroom técnico interactivo de los sistemas de almacenaje de GSA. Proyecto independiente de Lovable; GitHub es la fuente de verdad.

## Desarrollo local
Requisitos: Node.js 20 o superior y npm.

```bash
npm install
npm run dev
```

## Verificación
```bash
npm test
npm run lint
npm run build
```

## Arquitectura
- `src/data/storageSystems.ts`: catálogo tipado de siete familias.
- `src/experience/WarehouseScene.tsx`: nave procedural y recorrido 3D con Three.js y GSAP ScrollTrigger.
- `src/App.tsx`: navegación, paneles explicativos y contenido accesible.
- `src/styles.css`: interfaz adaptable a escritorio y móvil.

## Sistemas incluidos
Convencional, compactación (drive-in / drive-through), cantilever, dinámica, entreplantas, picking y automatizada (transelevador, miniload y shuttle).

## Publicación en GitHub Pages
El workflow `.github/workflows/deploy-pages.yml` compila y publica automáticamente al actualizar `main`. La URL prevista es:

`https://dgr198213-ui.github.io/gsa-visita-3d/`

La primera publicación requiere habilitar GitHub Pages con **Source: GitHub Actions** en Settings → Pages. El despliegue no se ejecutará desde la rama de trabajo; primero habrá que integrar el PR en `main`.

## Límites de uso
La geometría y los textos son ilustrativos. No son planos de fabricación, cálculos estructurales, tablas de carga, validaciones técnicas ni declaraciones de conformidad normativa de GSA. Cualquier diseño real requiere datos de proyecto y validación técnica específica.
