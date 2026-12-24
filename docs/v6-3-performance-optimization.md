# V6.3 — Optimización de perforaciones de puntal

## Objetivo
Reducir el coste de renderizado de los miles de pequeños objetos que representan las perforaciones de los puntales, sin cambiar su posición ni su escala visual.

## Cambio técnico
- Las perforaciones se generan como transformaciones locales mediante `createUprightPerforations`.
- Se agrupan por sector en un único `THREE.InstancedMesh` por grupo de estantería, reutilizando la geometría y el material compartidos.
- Las instancias no proyectan ni reciben sombras: por su tamaño y función gráfica no aportan una sombra útil y así se reduce trabajo de GPU.
- La escala, separación vertical y posición respecto al perfil se conservan respecto al bucle anterior.
- La geometría principal, los hotspots y el recorrido/cámara no se modifican.

## Validación
- Pruebas unitarias de transformaciones y límites verticales.
- CI: tests, TypeScript/lint y build.
- Revisar visualmente móvil y escritorio: continuidad de perforaciones, oclusión, sombras y estabilidad de cámara.
- Comparar el número de objetos de escena y el tiempo de renderizado en el mismo dispositivo antes/después si se dispone de medición.

## Límite
Es una optimización de representación. Las perforaciones son detalle ilustrativo, no geometría de fabricación ni indicación de sección resistente.
