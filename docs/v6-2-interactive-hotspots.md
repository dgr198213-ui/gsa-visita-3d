# V6.2 — Hotspots interactivos

## Objetivo
Hacer que los marcadores 3D de los componentes sean seleccionables con ratón, lápiz o pantalla táctil y mantener el acceso equivalente mediante los controles HTML del recorrido.

## Implementación
- Las coordenadas locales de los hotspots se separan en `src/experience/hotspotAnchors.ts`.
- Cada sistema dispone de anclajes identificados por los mismos IDs que las fichas de `storageSystems`.
- Los marcadores de la zona activa se muestran como anillos discretos y responden a Pointer Events.
- Al seleccionar un marcador se abre la ficha contextual y el recorrido se desplaza a la zona correspondiente.
- Se conserva el selector HTML de componentes; los marcadores 3D son una vía adicional, no el único mecanismo de navegación.
- La selección se limita a los marcadores de la zona visible.

## Límites
Las posiciones son anclajes de interfaz sobre geometría ilustrativa. No representan puntos de inspección, uniones calculadas ni referencias de montaje. El contenido técnico y las capacidades siguen sujetos a documentación controlada de cada instalación.

## Validación pendiente
Revisar interacción táctil y precisión visual en móvil y escritorio. Confirmar que cada anillo queda próximo al componente descrito y que no tapa detalles importantes.
