# GSA Visita 3D — reconstrucción industrial

## Objetivo
Convertir el showroom en una visita virtual industrial reconocible, no en una colección de formas genéricas. La escena debe explicar visualmente los sistemas de almacenaje que GSA diseña, monta, inspecciona y mantiene.

## Criterios de modelado
- Adoptar una escala visual coherente: 1 unidad Three.js representa 1 m de referencia en el modelo conceptual. No publicar cotas de fabricación ni capacidades sin datos de proyecto/fabricante.
- Modelar por separado estructura portante, elementos de apoyo, conexiones, unidades de carga y protecciones.
- Mantener diferenciación funcional entre sistemas: acceso directo, almacenamiento compacto, flujo por gravedad, voladizo, picking manual, entreplanta y automatización.
- Dar prioridad a siluetas y componentes reconocibles antes que a efectos visuales.
- Optimizar geometría repetida y sombras para equipos de escritorio y móviles.

## Sistemas y componentes que deben distinguirse
1. Convencional APR: bastidores con puntales perforados, diagonales, placas base, anclajes, largueros con conectores, seguros, protectores y palets.
2. Compactación: calles profundas, carriles de apoyo, ménsulas, topes y arriostramiento. Diferenciar drive-in/drive-through; contemplar shuttle como variante.
3. Cantilever: columnas, bases prolongadas, brazos en voladizo, diagonales, topes y paquetes de tubos/perfiles/tableros.
4. Dinámica: distinguir pallet-flow FIFO (rodillos, frenos, separadores y salida) de push-back LIFO (carros/carriles inclinados).
5. Entreplanta: pilares, vigas principales/secundarias, piso modular, escalera, barandillas, rodapié y zona de transferencia.
6. Picking: montantes, largueros, estantes/paneles, cajas y pasillos de preparación.
7. Automatizada: estanterías altas, carril inferior/superior, mástil y carro extractor de transelevador, transportadores y estaciones P&D. Miniload/shuttle como variantes explicativas.

## Nave y recorrido
- Nave amplia con pórticos, pilares, cerchas, correas, cubierta, lucernarios, iluminación industrial, pavimento y señalización.
- Separar visualmente las siete zonas y reservar espacio de circulación entre sistemas.
- Cámara a altura humana y perspectivas que permitan entender estructura y operación; evitar atravesar modelos o mirar a zonas vacías.
- En cada parada, mostrar un encuadre general y un acercamiento a componentes clave.
- Mantener navegación alternativa por fichas si WebGL no está disponible.

## Límites técnicos y de seguridad
La escena es divulgativa. No constituye plano de montaje, cálculo estructural, validación de capacidad, evaluación APQ ni declaración de conformidad. Dimensiones, perfiles, anclajes, holguras y protecciones definitivas deben proceder de planos y documentación controlada del proyecto/fabricante. No convertir valores orientativos de manuales en especificaciones universales.

## Estado de esta iteración
- Rama: `feature/industrial-scale-rebuild`.
- Se han reforzado las geometrías APR, compactación, cantilever, dinámica FIFO, entreplanta, picking y AS/RS.
- Pendiente: inspección visual real, mejora integral de la nave, separación y señalética de zonas, variante push-back/shuttle, detalle de componentes y optimización de rendimiento.
- No integrar en `main` ni dar por publicada esta iteración hasta pasar CI y revisión visual.
