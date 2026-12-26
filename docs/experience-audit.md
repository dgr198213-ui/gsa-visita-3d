# Auditoría de experiencia, cámara y rendimiento

**Fecha:** 2026-12-26  
**Base revisada:** `main` en `696190c5be856ef553fe08dee0132db380fbadd5`  
**Método:** inspección estática de `App.tsx`, `WarehouseScene.tsx`, `sceneCameraNavigation.ts`, estilos y catálogo. No se ha ejecutado un navegador automatizado ni una prueba física en móvil; por tanto, no se declara validación visual.

## Resumen

La aplicación tiene recorrido guiado, once sistemas, selección de piezas, despiece, vista explosionada, cámara orbital, vistas predefinidas y modo primera persona. El renderizado se solicita mediante una cola de `requestAnimationFrame`, no mediante un bucle continuo incondicional.

## Hallazgos y acciones de esta revisión

| Área | Hallazgo de código | Acción / estado |
|---|---|---|
| Geometría repetida | `strut()` creaba un `BoxGeometry` nuevo por cada diagonal o tirante. | Se reutiliza la geometría unitaria compartida y se escala por pieza. |
| Sombras | Shadow map PCF suave de 2048² y sombras activadas también en móvil. | Se desactivan sombras en móvil y se reduce a 1024² en escritorio. |
| Resolución | Pixel ratio máximo 1.65 en todos los dispositivos. | Se limita a 1.25 en móvil y 1.5 en escritorio. |
| Liberación GPU | El desmontaje recorría cada mesh y podía llamar varias veces a `dispose()` sobre geometrías compartidas. | Se deduplican las liberaciones y se preservan las geometrías globales compartidas. |
| Contexto WebGL | Se detecta `webglcontextlost`, pero no hay recuperación explícita del renderer. | Mantener el fallback y probar restauración real; recuperación automática queda pendiente. |
| Carga inicial | Los once sistemas se construyen en el montaje inicial, aunque las zonas no activas se oculten. | Riesgo de coste inicial y memoria GPU; evaluar carga diferida por zona en una iteración separada. |
| Primera persona móvil | Existe mirada por arrastre táctil como alternativa a Pointer Lock, pero el movimiento se basa en WASD/flechas. | Limitación funcional móvil: hacen falta controles táctiles de desplazamiento para una experiencia completa. |
| Primera persona escritorio | Movimiento con teclado, límites globales y retorno a pose orbital. | Requiere prueba manual de colisiones, altura, límites y retorno de cámara. |
| Selección 3D | Raycasting sobre hotspots y grupo del sistema activo. | Probar selección con geometrías densas, piezas ocultas y vista explosionada. |

## Criterios de prueba visual pendientes

1. **Escritorio:** recorrido completo, cambio de zona, órbita, zoom, pan, seis vistas predefinidas, primera persona, retorno al recorrido, selección de pieza y despiece.
2. **Móvil:** orientación vertical/horizontal, scroll normal, gestos en modo libre, paneles desplazables, fichas y hotspots. Probar específicamente un dispositivo sin Pointer Lock.
3. **WebGL:** fallback inicial, pérdida de contexto, remontaje de escena y ausencia de canvas duplicado.
4. **Rendimiento:** medir FPS, tiempo de primera escena, memoria GPU y temperatura tras recorrer los once sistemas. Comparar escritorio y móvil con sombras reducidas.
5. **Accesibilidad:** teclado, foco, Escape, lectores de pantalla, movimiento reducido y controles táctiles.

## Límites

- La auditoría estática no acredita FPS, consumo real de memoria, calidad visual, ausencia de clipping ni comportamiento táctil.
- La geometría continúa siendo conceptual. No acredita dimensiones, cargas, estabilidad ni conformidad normativa.
- La carga diferida de sistemas y los controles de desplazamiento táctiles son mejoras futuras; no se deben dar por implementadas.
