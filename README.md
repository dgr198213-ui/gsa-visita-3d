# GSA Visita 3D

Showroom técnico interactivo de los sistemas de almacenaje de GSA. Proyecto independiente de Lovable; GitHub es la fuente de verdad.

**Estado del catálogo:** 11 sistemas representados mediante geometría 3D conceptual. La escena no es un modelo de fabricación ni una validación estructural.

## Sistemas incluidos

1. **Convencional (APR):** bastidores, puntales, largueros y unidades paletizadas.
2. **Compactación:** Drive-In y Drive-Through.
3. **Cantilever:** columnas y brazos para cargas largas.
4. **Dinámica FIFO:** canales de rodillos, frenos y separación de salida.
5. **Bases móviles:** bloques desplazables sobre raíles y calle activa.
6. **Pallet Shuttle:** carro satélite y canales profundos.
7. **Entreplantas:** pilares, vigas, forjado, accesos y protecciones.
8. **Picking manual:** niveles, bandejas y ubicaciones.
9. **Miniload:** almacenamiento automatizado de cajas y cubetas.
10. **AS/RS para paletas:** transelevador y estanterías de gran altura.
11. **Almacén autoportante:** estructura integrada con cubierta y cerramientos.

## Funcionalidades

- Recorrido guiado por las once zonas.
- Exploración libre con órbita, zoom, desplazamiento y vistas predefinidas.
- Modo primera persona: movimiento con teclado en escritorio y control de mirada mediante arrastre táctil cuando Pointer Lock no está disponible.
- Hotspots y selección de componentes 3D.
- Despiece por familias de componentes, visibilidad selectiva y vista explosionada.
- Fichas técnicas conceptuales con planta, alzado, perfil, sección, detalle y layout.
- Selector Drive-In / Drive-Through para compactación.
- Interfaz adaptable y alternativa de fichas cuando WebGL no está disponible.

## Desarrollo local

Requisitos: Node.js 20 o superior y npm.

```bash
npm ci
npm run dev
```

## Verificación

```bash
npm test
npm run lint
npm run build
node --check scripts/gsa-ai-developer.mjs
```

El workflow **CI** ejecuta estas comprobaciones en PR y en actualizaciones de `main`; también permite ejecución manual desde GitHub Actions.

## Arquitectura

- `src/data/storageSystems.ts`: catálogo tipado de los once sistemas.
- `src/data/sceneParts.ts`: familias de componentes y paletas.
- `src/experience/WarehouseScene.tsx`: escena procedural Three.js, geometrías, hotspots, selección y renderizado.
- `src/experience/sceneCameraNavigation.ts`: órbita, vistas, primera persona y puntos de interés.
- `src/App.tsx`: navegación, fichas, paneles explicativos y contenido accesible.
- `src/styles.css`: interfaz adaptable a escritorio y móvil.
- `docs/`: auditorías conceptuales, criterios de calidad y límites de uso.

## Publicación en GitHub Pages

El workflow `.github/workflows/deploy-pages.yml` publica desde `main` y también admite ejecución manual.

URL: <https://dgr198213-ui.github.io/gsa-visita-3d/>

Requisitos de repositorio: GitHub Pages debe utilizar **Source: GitHub Actions** en Settings → Pages. El workflow necesita los permisos `contents: read`, `pages: write` e `id-token: write`. Si GitHub muestra `action_required` y no crea trabajos, debe revisarse la política de aprobación/ejecución de Actions en Settings; cambiar el YAML no elimina una aprobación impuesta por la configuración del repositorio.

## Agente de desarrollo IA

`.github/workflows/gsa-ai-developer.yml` es manual y requiere `OPENAI_API_KEY` y `OPENAI_MODEL` como secreto/variable. El agente puede crear una rama y un PR draft, pero no puede aprobar ni fusionar. Está limitado a archivos de código y documentación permitidos, una salida máxima de 6.000 tokens y un contexto de archivos limitado por el script. La ejecución consume créditos API; no se ejecuta en cada push ni en cada PR.

Para controlar el gasto, configura límites y alertas en el proyecto de OpenAI Platform. El límite de salida del modelo no sustituye un presupuesto monetario de cuenta.

## Límites de uso

La geometría y los textos son ilustrativos. No son planos de fabricación, cálculos estructurales, tablas de carga, validaciones técnicas ni declaraciones de conformidad normativa de GSA. Las vistas, cantidades y cotas conceptuales no sustituyen documentación controlada. Cualquier diseño real requiere datos de proyecto y validación técnica específica.
