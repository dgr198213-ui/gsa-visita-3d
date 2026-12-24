# GSA Visita 3D — Especificación de diseño

## Objetivo
Convertir la demo original en un showroom 3D interactivo de GSA, alojado en el repositorio independiente `dgr198213-ui/gsa-visita-3d`, con una nave logística ampliada y siete zonas de sistemas de almacenaje.

## Alcance funcional
1. Mantener el recorrido scrollytelling: la posición de cámara y su objetivo evolucionan con el desplazamiento vertical.
2. Construir una nave mayor que la demo original, organizada en siete zonas reconocibles.
3. Permitir navegación directa por zona desde un índice accesible, además del recorrido continuo.
4. Cada zona tendrá una ficha explicativa con funcionamiento, aplicaciones, componentes principales y consideraciones generales.
5. Incorporar hotspots sobre elementos visibles de los modelos 3D.
6. Mantener diseño adaptable a escritorio y móvil, navegación por teclado y alternativa cuando WebGL no esté disponible.
7. Mantener el proyecto independiente de Lovable; el repositorio GitHub será la fuente de verdad.

## Las siete zonas
- Convencional: bastidores, puntales, diagonales, largueros, niveles y unidades de carga paletizadas.
- Compactación: drive-in y drive-through; canales interiores y acceso de carretilla. Explicar diferencias de acceso y gestión de inventario sin fijar reglas universales.
- Cantilever: columnas, bases, brazos y almacenamiento de cargas largas.
- Dinámica: canales de rodillos por gravedad para pallets y soluciones dinámicas para cajas; explicar FIFO/LIFO según configuración real.
- Entreplantas: pilares, vigas, forjado, escaleras y protección perimetral.
- Picking: estanterías manuales, niveles de preparación y flujo de reposición/pedido.
- Automatizada: representación conceptual de transelevador, miniload y shuttle; indicar que son variantes de automatización, no un único sistema.

## Arquitectura
- Conservar React, TypeScript, Three.js y GSAP de la demo.
- Separar datos descriptivos de los constructores geométricos.
- Definir catálogo tipado de zonas y puntos interactivos.
- Dividir geometría en constructores reutilizables por familia, compartiendo materiales y geometrías cuando proceda.
- Mantener la escena optimizada mediante instancing cuando exista repetición, control de sombras, límites de pixel ratio y render bajo demanda.
- Mantener limpieza explícita de geometrías, materiales, texturas, render targets, controles y renderer.
- No añadir backend ni autenticación: showroom público/privado estático, sin datos personales ni datos operativos.

## Límites técnicos y de contenido
- Todas las dimensiones y modelos son ilustrativos.
- No publicar capacidades admisibles, tablas de carga, cálculos, tolerancias certificadas ni afirmaciones de conformidad normativa.
- No presentar modelos conceptuales como diseño de fabricación o validación estructural de GSA.
- Los textos deben describir principios generales y advertir cuando el comportamiento depende de configuración.
- No introducir modelos o texturas con licencias no verificadas; priorizar geometría procedural y recursos propios.

## Criterios de aceptación
- Las siete zonas existen en la escena y son identificables desde el recorrido y el índice.
- Cada zona abre una ficha coherente con su familia de almacenaje.
- Los hotspots están asociados a componentes visibles y no aparecen en etapas incorrectas.
- El scroll y la navegación directa sincronizan etapa, cámara, texto y progreso.
- Funciona en escritorio y móvil; se puede navegar sin depender exclusivamente del ratón.
- Si WebGL no está disponible, se muestra una alternativa informativa funcional.
- `npm run build`, `npm run lint` y `npm test` (si existe suite) se ejecutan y sus resultados quedan documentados.
- README documenta instalación, ejecución local, estructura, publicación y límites de uso.

## Referencia técnica
La demo de partida usa React 19, TypeScript, Three.js, GSAP/ScrollTrigger y Vite/TanStack Start. Para repetir geometría se priorizará `THREE.InstancedMesh`, que reduce draw calls; la liberación de recursos GPU se hará explícitamente mediante las APIs `dispose()` correspondientes.
