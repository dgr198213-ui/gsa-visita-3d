# Auditoría geométrica de las 11 familias

**Fecha:** 2026-12-24  
**Archivo revisado:** `src/experience/WarehouseScene.tsx`  
**Criterio:** la geometría debe corresponder con el sistema descrito, permitir identificar sus componentes y no sugerir una variante que el texto no declara.

## Prioridades

- **P0 — discrepancia de sistema:** la forma actual puede hacer que el usuario interprete otro sistema o un modo operativo incorrecto.
- **P1 — componente faltante o mal colocado:** el sistema se reconoce, pero falta una pieza relevante o el hotspot no apunta de forma fiable.
- **P2 — mejora de legibilidad:** la solución es conceptualmente válida, pero necesita más contraste, separación, señalización o detalle.

Las propuestas no introducen dimensiones normativas. Las cotas deben permanecer paramétricas o marcadas como “por definir”.

## Resumen de prioridades

| Familia | Prioridad | Estado tras V6 |
|---|---:|---|
| APR convencional | P1 | Pendiente: la geometría actual necesita revisar uniones, apoyos y hotspot; no se ha modificado en V6. |
| Compactación | P0 | Selector Drive-In / Drive-Through añadido a la interfaz y conectado al constructor geométrico. Pendiente validar visualmente topes, guiado y arriostramiento por calle. |
| Cantilever | P1 | Pendiente: revisar voladizos de carga y retenciones; sin cambios en V6. |
| Dinámica FIFO | P1 | Pendiente: diferenciar visualmente entrada/salida y verificar frenos, flechas y hotspot; sin cambios en V6. |
| Bases móviles | P0 | Corregida la separación entre chasis centrales: queda una abertura geométrica de 1,3 m, compatible con la banda visual de calle de 1,25 m. Pendiente revisar enclavamientos y protecciones. |
| Pallet Shuttle | P1 | Corregido: un único shuttle en canal central/nivel intermedio y hueco reservado para evitar solape con la paleta. Pendiente revisar hotspot y transferencia frontal. |
| Entreplanta | P1 | V6.1: escalera con peldaños, hueco de forjado, desembarco y transferencia protegida representados. Pendiente revisión visual en móvil y escritorio. |
| Picking manual | P1 | Pendiente: aclarar o desarrollar la pasarela elevada; hotspot de caja por corregir. |
| Miniload | P0 | Pendiente: revisar posición de extracción y coherencia de bandejas frente al pasillo. |
| AS/RS paletas | P0 | Corregida la posición de la paleta capturada para mantenerla dentro de la calle y bajo el larguero superior. Pendiente desarrollar estaciones de entrada/salida conectadas. |
| Autoportante | P1 | Envolvente semitransparente activada y excluida de sombras; pendiente detallar puertas y transferencia. |

## Análisis y corrección propuesta por familia

### 1. APR convencional

**Lo que funciona.** La función `conventional()` crea cuatro planos de bastidor, puntales verticales, diagonales, largueros, cargas paletizadas, protecciones y bases. La correspondencia general con una estantería regulable para paletas es buena.

**Discrepancias.** Las piezas de unión de `beam()` aparecen como pequeños volúmenes finales, pero no se distinguen claramente conector, clavija de seguridad y placa base. Las placas amarillas inferiores parecen protecciones o apoyos sin una lectura inequívoca de anclaje. El hotspot del bastidor está en `[-3.15, 2.8, 0]`, mientras que el bastidor se repite longitudinalmente en varios valores de `z`; puede marcar una zona vacía si el usuario interpreta el primer plano.

**Corrección P1.** Crear un detalle de unión reutilizable con tres piezas separadas: conector del larguero, clavija de seguridad y placa base con dos anclajes visibles. Añadir una pequeña placa de características en el frente del módulo, sin capacidad numérica. Mover el hotspot del bastidor al primer plano real, por ejemplo `z = -4`, o calcularlo desde la posición de cámara. Mantener las cargas dentro del vano y añadir una etiqueta visual “BASTIDOR / LARGUERO / BASE”.

### 2. Estanterías compactas

**Lo que funciona.** `compact()` contiene líneas de bastidor en los extremos, carriles longitudinales, unidades de carga profundas y topes.

**Discrepancia P0.** La escena muestra tres canales con elementos de cierre en ambos extremos (`z = -2.45` y `z = 2.45`). Eso no comunica una variante concreta: un Drive-In normalmente tiene un frente de operación y un tope posterior; un Drive-Through necesita dos frentes operativos y no debe dibujarse como una calle cerrada por dos topes equivalentes. El texto actual menciona ambos modos, pero la geometría no permite seleccionarlos.

**Corrección P0.** Introducir una variante explícita `compactMode: "drive-in" | "drive-through"`. En Drive-In, dejar un frente abierto, colocar tope trasero y flecha de carga/extracción en un solo sentido. En Drive-Through, abrir ambos frentes, sustituir los topes por guías/retenciones compatibles y mostrar dos flechas. Cambiar el hotspot de `lane` según el modo y mostrar una etiqueta visible “DRIVE-IN · LIFO” o “DRIVE-THROUGH · FIFO POTENCIAL”.

### 3. Estantería cantilever

**Lo que funciona.** Se representan columnas, bases prolongadas, brazos a distintas alturas y elementos longitudinales de apoyo.

**Discrepancias.** Los arriostramientos actuales se dibujan solo en ciertos pares de columnas y no forman una lectura continua de puente longitudinal. Los pequeños cubos amarillos encima de los brazos no explican claramente retención de carga; pueden parecer sensores o topes aislados. La carga larga existe, pero no se separa visualmente de los brazos.

**Corrección P1.** Añadir puentes de arriostramiento longitudinales en la parte trasera y diagonales entre columnas. Sustituir los cubos por topes/retenciones lineales en el extremo de cada brazo. Añadir tubos o tableros largos con longitud menor que la alineación, apoyados en varios brazos. Mantener el hotspot del brazo sobre un voladizo real y el de base sobre la placa y anclajes.

### 4. Estantería dinámica FIFO

**Lo que funciona.** `dynamic()` crea rodillos, ligera variación de altura, frenos, separadores, topes y paletas en profundidad.

**Discrepancias.** El gradiente de altura es muy pequeño y puede no leerse en móvil. Los dos frentes no están diferenciados como reposición y expedición. Los frenos aparecen como elementos puntuales, pero no hay un separador claramente visible que libere la primera paleta. El hotspot `brake` apunta a `z = -2.05`, cerca de un extremo, pero la pieza exacta no está diferenciada.

**Corrección P1.** Aumentar solo visualmente la pendiente, sin asociarla a un valor normativo. Colorear el frente de carga y el frente de descarga con materiales distintos y añadir flechas de flujo. Modelar un freno como rodillo o conjunto de control y un separador vertical entre primera y segunda paleta. Etiquetar “ENTRADA / REPOSICIÓN” y “SALIDA / PRIMERA UNIDAD”. No añadir ningún texto Push-Back a esta geometría.

### 5. Bases móviles

**Lo que funciona.** Se crean bloques independientes de estantería, calle central, chasis y elementos de cierre.

**Discrepancia P0.** En la línea 161, el bucle `z+w*.0` deja constante la posición longitudinal de los pequeños elementos de raíl. El resultado es una acumulación de piezas superpuestas, no un raíl continuo. Además, la escena no deja claro qué bloque se desplaza ni qué sensores impiden cerrar la calle con presencia de personas.

**Corrección P0.** Sustituir los elementos superpuestos por raíles continuos longitudinales en las posiciones de cada línea de carro y añadir ruedas/rodillos espaciados a lo largo del eje de desplazamiento. Separar visualmente chasis, estantería y raíl con materiales diferentes. Añadir un bloque abierto con marcador de “CALLE ACTIVA”, barrera frontal, sensor y señal de enclavamiento. La interacción del hotspot `rail` debe resaltar un raíl real; `aisle` debe resaltar la única calle abierta, no el centro geométrico de todo el sistema.

### 6. Pallet Shuttle

**Lo que funciona.** Hay canales por nivel, carriles longitudinales, paletas, topes y un objeto que pretende ser el carro satélite.

**Discrepancias.** El shuttle se crea en `y = 1.05`, mientras que los canales se sitúan en niveles `1.1`, `2.45` y `3.8`; queda en el nivel inferior y no se comunica como equipo transferible a los niveles superiores. El frente de transferencia es una barra, pero no una zona de carga/descarga claramente identificada.

**Corrección P1.** Mostrar un único shuttle ampliado en un canal activo, preferiblemente en el segundo nivel para evitar que se confunda con el suelo. Añadir ruedas, plataforma superior y una pequeña paleta sobre el carro. Crear un frente de transferencia con plataforma, guía y flecha de entrada. Mantener el resto de canales sin shuttle para no sugerir que todos los niveles están ocupados simultáneamente. El hotspot debe seguir al canal activo.

### 7. Entreplanta y pasillos elevados

**Lo que funciona.** `mezzanine()` incorpora pilares, vigas, forjado, barandillas, escalera y una zona de acceso.

**Discrepancias.** El rodapié no forma un perímetro continuo y no se distingue una transferencia de paletas con protección. La escalera se percibe como una rampa diagonal de dos largueros, pero no siempre se leen peldaños, desembarco y barandilla. El hueco de transferencia no está representado como puerta o barrera.

**Corrección P1.** Añadir rodapié continuo en los bordes abiertos, escalera con peldaños y doble pasamanos, y una puerta o barrera abatible en el punto de transferencia. Dibujar un hueco de paleta con protección perimetral. Mantener el forjado como superficie modular y añadir un acceso claramente separado del área de carga.

### 8. Picking manual

**Lo que funciona.** Hay estanterías, bandejas, cajas, separadores y protección inferior.

**Discrepancia P1.** El catálogo menciona “pasarelas y niveles”, pero la función `picking()` solo construye una estantería de acceso a nivel de suelo; no hay una pasarela elevada ni una escalera.

**Corrección P1.** Elegir una de dos soluciones coherentes. O bien eliminar “pasarelas” del texto y dejarlo como picking manual de niveles bajos; o bien añadir una pasarela central elevada, barandilla, rodapié y escalera. La primera opción es más prudente si no se quiere aumentar la complejidad del modelo. Los hotspots deben apuntar a una bandeja y a una ubicación de caja reales.

### 9. Miniload

**Lo que funciona.** Existe un mástil central, carril superior/inferior, cubetas, transportador frontal y estación de preparación.

**Discrepancia P0.** Las estanterías se generan con puntales para muchos valores de `x` y solo dos valores de `z`. Eso produce una retícula transversal de columnas, no dos frentes de almacenamiento claramente enfrentados a un pasillo central. Las cubetas se colocan alrededor de cada puntal y el mástil no tiene un carro extractor lateral claramente unido a una ubicación.

**Corrección P0.** Reorganizar la geometría en dos frentes de rack paralelos, con ubicaciones de cubetas orientadas hacia un pasillo central. Mantener un transelevador vertical en ese pasillo, con mástil, carro extractor horizontal y cubeta visible en la posición de extracción. Conectar el pasillo con el transportador y el puesto P&D frontal. No modelar shuttle en esta familia salvo como variante independiente.

### 10. AS/RS para paletas

**Lo que funciona.** Se intenta representar dos líneas de rack, una calle central, transelevador, carril inferior/superior y transportador de cabecera.

**Discrepancia P0.** En la línea 150, las vigas y paletas se colocan alrededor de `x = -1.1` y `x = 1.1`, es decir, dentro de la calle central, en vez de estar claramente sobre las caras de rack cercanas a `x = -3.2` y `x = 3.2`. Esto puede hacer que el usuario vea cargas suspendidas en el pasillo. El transelevador aparece como una caja central, pero no tiene una plataforma/horquilla inequívoca.

**Corrección P0.** Colocar las cargas y largueros sobre las caras de rack, dejando libre la calle central. Añadir dos bastidores enfrentados, un carril inferior continuo, una guía superior y un transelevador con mástil, carro extractor y paleta capturada. En la cabecera, conectar el transportador a una estación de entrada y otra de salida. Mantener el hotspot `crane` en el carro real y `transfer` en la estación P&D.

### 11. Almacén autoportante

**Lo que funciona.** Es la familia que más claramente comunica una envolvente completa: bastidores altos, cubierta, fachadas, cimentación y arriostramientos.

**Discrepancias.** Las fachadas de vidrio son superficies continuas sin modulación de paneles, puertas ni puntos de transferencia. La cimentación aparece como una placa amarilla, pero no se distingue de un simple contorno de suelo. Los arriostramientos exteriores son escasos para explicar la acción estructural del edificio.

**Corrección P1.** Añadir modulación de paneles de fachada y cubierta, una puerta o estación de entrada/salida y una zona de transportadores. Convertir la cimentación en losa con placas base y anclajes visibles en un único detalle ampliado. Añadir cruces de arriostramiento en fachada y cubierta, sin afirmar que el patrón sea un cálculo real. Mantener la envolvente transparente o semitransparente para no ocultar las estanterías.

## Correcciones transversales recomendadas

### Hotspots

Los hotspots deben apuntar a una pieza real, no al centro aproximado del sistema. Para piezas repetidas, conviene seleccionar siempre la más cercana al frente de cámara y mantener el marcador dentro de la geometría. Para Compactación, Bases móviles y AS/RS, el hotspot debe depender de una variante o modo operativo.

### Convenciones visuales

Usar una convención consistente: azul para estructura principal, naranja para elementos operativos, amarillo para seguridad/señalización, zinc para perfiles y rodillos, y un color diferenciado para unidades de carga. Añadir flechas de flujo solo en sistemas donde el sentido sea parte de la definición: Drive-In/Drive-Through, FIFO, shuttle, transportadores y AS/RS.

### Componentes de seguridad

Los elementos de seguridad deben ser piezas reconocibles, no pequeños cubos aislados: protecciones de puntal, topes, rodapiés, barandillas, barreras, sensores, enclavamientos y placas base. Deben tener hotspots o aparecer en el panel técnico del sistema correspondiente.

### Escala y cotas

Las cotas de la capa técnica deben seguir siendo etiquetas conceptuales. No convertir las dimensiones internas usadas por Three.js en milímetros, metros certificados o capacidades de carga. Si se quieren mostrar valores reales, deben introducirse desde datos de proyecto versionados y no desde constantes geométricas.

## Orden recomendado de implementación

1. **P0:** separar Drive-In/Drive-Through y corregir Bases móviles.
2. **P0:** reorganizar Miniload y AS/RS para que los racks no invadan el pasillo del transelevador.
3. **P1:** mejorar shuttle, dinámica FIFO y entreplanta.
4. **P1:** completar cantilever, APR, autoportante y picking.
5. **P2:** añadir etiquetas, flechas de flujo, detalles visuales y pulido de hotspots.

## Resultado esperado

Después de estas correcciones, cada familia debería permitir responder visualmente a tres preguntas: **qué sistema es**, **qué componente se está señalando** y **cómo funciona el flujo de carga**. La geometría seguirá siendo ilustrativa y no sustituirá cálculo, planos de fabricación, BOM validado ni documentación de proyecto.


## Actualización V6.1 — Entreplanta

La función `mezzanine()` se ha reorganizado para que la lectura del sistema sea inequívoca:

- Forjado formado por paneles modulares, dejando dos huecos geométricos diferenciados: acceso peatonal y transferencia de paletas.
- Escalera con 16 peldaños, largueros laterales, doble pasamanos inclinado y desembarco separado del área de transferencia.
- Barandilla perimetral con pasamanos superior, travesaño intermedio y rodapié.
- Hueco de transferencia con perímetro señalizado y puerta representada en posición cerrada.
- Parámetros geométricos aislados en `src/experience/mezzanineLayout.ts` y pruebas unitarias asociadas.

**Referencia documental:** el *Manual Técnico de Dibujo e Ingeniería de Sistemas de Almacenaje Industrial*, apartado 5.3 (página 9 del PDF), indica representar barandillas de 1000 mm, rodapié de 150 mm, escaleras de paso inclinado y puertas basculantes o correderas para el trasvase de paletas.

**Límite:** las cotas internas de la escena son parámetros de representación. La geometría no acredita cumplimiento normativo, capacidad, ergonomía, evacuación ni dimensionamiento constructivo. Requiere revisión técnica y visual antes de utilizarse como referencia de proyecto.


---

## Revisión posterior a PR #32 — 2026-12-26

PR #32 incorporó cambios geométricos verificables en el código de APR, compactación, cantilever, dinámica FIFO, bases móviles, shuttle y AS/RS: nuevos detalles de unión/protección, soportes inclinados, arriostramientos, conjuntos de freno, elementos de chasis y detalles del carro satélite/transelevador.

**Estado de validación:** estos cambios se han confirmado en el diff integrado, pero no se ha realizado una inspección visual en navegador. Por tanto, las observaciones históricas de este documento no se consideran cerradas automáticamente. Los puntos P0/P1 deben revisarse con capturas o una sesión visual sobre el SHA publicado. Miniload, Picking y Autoportante mantienen sus observaciones específicas hasta que se verifiquen sus geometrías y hotspots.

La escena se considera una representación conceptual. Ningún cambio de geometría implica validación de cargas, perfiles, uniones, anclajes o cumplimiento normativo.
