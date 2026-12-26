# Control de calidad — GSA Visita 3D

## Automatización

- [ ] Ejecutar `npm ci` con el lockfile versionado.
- [ ] Ejecutar `node --check scripts/gsa-ai-developer.mjs`.
- [ ] Ejecutar `npm test`.
- [ ] Ejecutar `npm run lint`.
- [ ] Ejecutar `npm run build`.
- [ ] Comprobar que CI crea trabajos en PR y en push a `main`.
- [ ] Comprobar que Pages genera artefacto y completa el despliegue.
- [ ] Verificar la URL publicada y que corresponde al SHA esperado de `main`.

## Recorrido y catálogo

- [ ] Comprobar el recorrido completo desde Convencional hasta Autoportante.
- [ ] Comprobar acceso directo a las once fichas técnicas.
- [ ] Confirmar que la ficha seleccionada es independiente de la zona activa del recorrido.
- [ ] Comprobar los once sistemas: Convencional, Compactación, Cantilever, Dinámica, Bases móviles, Pallet Shuttle, Entreplanta, Picking, Miniload, AS/RS y Autoportante.
- [ ] Comprobar los modos Drive-In y Drive-Through.
- [ ] Verificar que cada hotspot señala una pieza existente y no una posición aproximada vacía.

## Experiencia de escritorio

- [ ] Recorrido guiado con scroll y navegación por zonas.
- [ ] Exploración libre: órbita, zoom, pan y vistas predefinidas.
- [ ] Primera persona: activar/desactivar, ratón, WASD/flechas, límites de movimiento y retorno a recorrido.
- [ ] Selección de pieza, cambio de componente, ocultación y vista explosionada.
- [ ] Diálogo de detalle: foco inicial, Escape y retorno del foco.
- [ ] Navegación por teclado en selectores y pestañas.
- [ ] Preferencia de movimiento reducido.

## Experiencia móvil y táctil

- [ ] Probar en vertical y horizontal, en un móvil de gama media.
- [ ] Verificar que la escena no bloquea el scroll cuando no está en modo libre.
- [ ] En modo libre, comprobar gestos de órbita, zoom y desplazamiento.
- [ ] En primera persona, comprobar arrastre táctil para mirar y documentar la ausencia/presencia de controles táctiles de desplazamiento.
- [ ] Comprobar que botones, fichas, hotspots y despiece son utilizables sin solapamientos.
- [ ] Verificar tamaño de texto, contraste, scroll de paneles y acceso a las once fichas.

## WebGL, memoria y rendimiento

- [ ] Comprobar fallback cuando WebGL no está disponible.
- [ ] Comprobar recuperación o mensaje claro tras pérdida del contexto WebGL.
- [ ] Revisar FPS, memoria GPU y tiempos de carga con los once modelos.
- [ ] Confirmar que sombras y resolución de render se reducen en móvil.
- [ ] Confirmar reutilización de geometrías repetidas y liberación de recursos propios al desmontar.
- [ ] Comprobar que remontar la escena tras cambiar de variante no deja recursos inválidos ni canvas duplicados.

## Límites técnicos y documentales

- [ ] Confirmar que no se muestran capacidades de carga, tolerancias o validaciones no verificadas.
- [ ] Mantener visibles las advertencias de geometría conceptual.
- [ ] No presentar BOM, cotas o vistas como documentación de fabricación validada.
- [ ] Registrar los resultados de pruebas visuales con dispositivo, navegador, resolución y SHA probado.

**Estado de esta lista:** criterios de aceptación; las casillas no se consideran superadas por el mero hecho de que CI compile. La revisión visual requiere ejecución real en navegador y dispositivos.
