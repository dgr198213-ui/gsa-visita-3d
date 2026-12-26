# Auditoría del catálogo frente al manual técnico

**Fecha de revisión:** 2026-12-24  
**Repositorio:** `gsa-visita-3d`  
**Alcance:** textos del catálogo, correspondencia conceptual con las geometrías 3D y documentación técnica representada en la interfaz.

## 1. Criterio de esta auditoría

Esta revisión distingue tres niveles que no deben mezclarse:

1. **Terminología correcta:** el nombre y la descripción corresponden al sistema de almacenaje que se pretende mostrar.
2. **Correspondencia con la escena:** los componentes mencionados en el texto existen o están representados de forma reconocible en la geometría 3D y en los hotspots.
3. **Cumplimiento documental:** la instalación dispone de planos, cálculos, tolerancias, anclajes, despiece, validación y documentación controlada conforme al proyecto y a las normas aplicables.

El catálogo actual puede alcanzar los dos primeros niveles de forma conceptual. La aplicación, por sí sola, no puede demostrar el tercero.

## 2. Qué establece el manual

El documento `ManualTécnicodeDibujeIngenieríadeSistemasdeAlmacenajeIndustrial.pdf` es un manual de dibujo e ingeniería de sistemas de almacenaje. No es una certificación de producto, una declaración de conformidad ni una ficha universal de fabricante. Por eso, en esta auditoría se utiliza “el manual indica” o “el manual requiere para la documentación gráfica”, no “la aplicación cumple la norma”.

### 2.1 Documentación gráfica general — páginas 1–4

El manual trata formatos, cajetín, escalas, plegado, vistas ortogonales, primer diedro, cortes, secciones, perspectivas y acotación. Para una documentación técnica completa deben poder identificarse, según el tipo de plano:

- Formato, escala, cajetín, revisión y fecha.
- Planta, alzado y perfil.
- Sistema de proyección indicado.
- Cortes y secciones cuando sean necesarios para explicar perfiles o uniones.
- Cotas de módulos, niveles, profundidad, paso de perforación, holguras y espacios de operación.

Las escalas citadas por el manual son orientativas según el tipo de representación: aproximadamente 1:100, 1:200 o 1:500 para layouts; 1:20, 1:50 o 1:100 para módulos y alzados; y escalas mayores para detalles. La experiencia 3D no debe presentar esas escalas como si fueran las del proyecto real.

### 2.2 Referencias normativas — páginas 2–4

El manual relaciona estas normas con ámbitos distintos:

- **UNE-EN 15878:** términos y definiciones de sistemas de almacenaje.
- **EN 15512:** principios de cálculo estructural de estanterías regulables para paletas.
- **EN 15620:** tolerancias, deformaciones y holguras.
- **EN 15629:** especificación de sistemas de almacenaje.
- **EN 15635:** uso, inspección, mantenimiento y seguridad de estanterías.

La presencia de una referencia normativa en la interfaz no equivale a conformidad. La conformidad requeriría documentación técnica, alcance normativo aplicable, hipótesis de cálculo, ejecución y control.

### 2.3 Elementos constructivos y de validación — páginas 5–11

El manual relaciona, según el sistema, puntales, diagonales, horizontales, largueros, conectores, clavijas de seguridad, placas base, anclajes, carriles, brazos, rodillos, protecciones, accesos, transportadores, equipos automáticos, envolvente, cimentación y arriostramientos.

También contempla documentación que no puede inferirse de un modelo 3D: despiece o BOM, layout acotado, placa de características, datos de carga, validación de montaje, anclajes, inspección y mantenimiento.

## 3. Revisión de las once familias

| Sistema | Terminología | Correspondencia con la escena | Punto pendiente o riesgo |
|---|---|---|---|
| **APR convencional** | Correcta | Se identifican bastidores/puntales, diagonales, largueros y seguros. | Faltan planos acotados, sección de unión, placas base, anclajes, BOM y placa de carga real. |
| **Compactación** | Parcialmente correcta | Se representan canales, bastidores, carriles y topes. | Debe seleccionarse explícitamente **Drive-In** —normalmente acceso por un frente y flujo LIFO— o **Drive-Through** —acceso por ambos frentes y posible flujo FIFO—. No deben presentarse como un único modo simultáneo. |
| **Cantilever** | Correcta | Se corresponden columnas, bases y brazos. | Deben documentarse arriostramientos, retención de carga, uniones y cualquier ángulo de seguridad. La capacidad depende del proyecto y del fabricante. |
| **Dinámica FIFO** | Correcta tras la corrección anterior | Se muestran canales inclinados, rodillos, frenos, separador y salida. | Debe mantenerse separada de Push-Back, que es otra solución y normalmente se asocia a LIFO. |
| **Bases móviles** | Correcta | Se identifican carros/chasis, raíles y calle activa. | Deben quedar visibles o documentarse accionamiento, barreras, sensores y enclavamientos. La apertura debe reaccionar al componente seleccionado. |
| **Pallet Shuttle** | Correcta | Se corresponden carro satélite, canales, apoyo y topes. | Deben documentarse centrado, transferencia, control y seguridad del canal. |
| **Entreplanta** | Correcta | Se representan pilares, forjado, accesos y protecciones. | Deben incluirse en documentación de proyecto barandilla, rodapié, escalera, transferencia de paletas, cargas, evacuación y protección contra caídas. |
| **Picking manual** | Parcialmente correcta | Se muestran niveles, bandejas, ubicaciones y cajas. | La palabra “pasarelas” solo debe usarse si existe una pasarela elevada real en la escena o en una variante seleccionable. |
| **Miniload** | Corregida | La escena y el texto se centran en transelevador de cajas, cubetas, extractor, transportadores y puesto de preparación. | No debe decir “shuttle” salvo que se modele como variante independiente. P&D significa entrada/salida o **Pick-up & Deposit**; conviene escribir el término completo en la interfaz. |
| **AS/RS para paletas** | Correcta | Se corresponden estanterías, transelevador, guiado, extractor, transportadores y estaciones. | La validación requiere coordinación entre estructura, equipo, software, seguridad funcional y flujos de entrada/salida. |
| **Almacén autoportante** | Correcta como configuración conceptual | Se identifican bastidores, envolvente, cubierta, fachadas, cimentación y arriostramientos. | Debe dejar claro que es una solución estructural integrada; viento, nieve, sismo, suelo, envolvente y montaje requieren cálculo y documentación específicos. |

## 4. Elementos que la aplicación ya representa

La capa técnica incorporada en el showroom incluye ahora una representación conceptual de:

- Planta, alzado y perfil.
- Sección conceptual.
- Detalle de conector, seguro, placa base y anclaje pendiente de definir.
- Layout conceptual con recepción, almacenamiento, expedición, servicios y circulación.
- Cotas identificadas como longitud modular, altura/nivel y holgura, todas marcadas como “por definir”.
- Cajetín conceptual, número de documento y revisión.
- BOM conceptual basado en los componentes del catálogo.
- Placa de características con campos pendientes de validación.
- Referencia gráfica al primer diedro.

Estas vistas mejoran la lectura y la interacción, pero siguen siendo esquemas. Las cotas mostradas no son valores de fabricación ni sustituyen al plano controlado.

## 5. Elementos que no pueden darse por cumplidos

Aunque la interfaz muestre esos conceptos, todavía no puede afirmarse que exista cumplimiento documental porque faltan datos de proyecto y control:

- Escala real aprobada para cada plano.
- Cajetín oficial del proyecto, responsables, fechas y revisiones controladas.
- Cotas reales de módulos, niveles, profundidad, holguras, pasillos y circulación.
- Secciones y detalles dimensionados de cada perfil y unión.
- Referencias y cantidades verificadas del BOM.
- Layout real coordinado con edificio, equipos, recepción, expedición y seguridad.
- Placa de características con cargas y condiciones validadas.
- Cálculo estructural, tolerancias, deformaciones, anclajes y validación de montaje.
- Procedimientos de uso, inspección y mantenimiento.

## 6. Redacción recomendada para la interfaz

La advertencia principal debe mantenerse visible:

> **Representación conceptual. No constituye plano de fabricación, cálculo estructural ni certificación de conformidad.**

También se recomienda llamar a las cantidades “P/D — por definir” y a las cargas “por cálculo controlado”, evitando cifras de capacidad, tolerancias, holguras o certificaciones que no procedan de documentación controlada.

## 7. Fuentes consultadas

- Manual local: `/home/ubuntu/upload/ManualTécnicodeDibujeIngenieríadeSistemasdeAlmacenajeIndustrial.pdf`.
- **BS EN 15878:2010**, términos y definiciones: https://img.antpedia.com/standard/files/pdfs_ora/20230612/bs/BS%20EN/BS%20EN%2015878-2010.pdf
- Steel King, diferencias conceptuales entre Drive-In, Drive-Through, Pallet Flow, Pushback y AS/RS: https://www.steelking.com/products/rack-systems/

## Conclusión

Los textos del catálogo son adecuados como explicación conceptual después de separar correctamente FIFO por gravedad de Push-Back LIFO y después de limitar Miniload al transelevador de cajas que realmente aparece en la escena. La capa técnica ahora cubre visualmente los tipos de documento solicitados, pero no debe etiquetarse como “cumplimiento exacto del manual” hasta que exista documentación controlada con escala, cotas, proyección, cortes, detalles, BOM, layout, placa de características y validación técnica.


---

## Nota de actualización tras PR #32 — 2026-12-26

El PR #32 amplió detalles geométricos de APR, compactación, cantilever, dinámica, bases móviles, shuttle y AS/RS. No modificó el catálogo textual ni convierte las vistas técnicas en documentación de proyecto validada. La tabla de correspondencia conceptual de las once familias sigue siendo el marco de revisión; la nueva geometría debe pasar una comprobación visual por sistema antes de dar por resueltas las discrepancias descritas.

Se mantiene la advertencia: el catálogo y el modelo 3D no acreditan cálculo, capacidad, tolerancias, anclajes, conformidad normativa ni validación de montaje.
