# GSA Visita 3D · V6 — correcciones geométricas

**Rama:** `feat/v6-geometry-corrections`  
**Base:** `main`  
**Alcance:** correcciones geométricas y selector operativo.  
**Estado:** implementación preparada para revisión; no declarar validación técnica ni pruebas de ejecución hasta que CI las complete.

## Cambios implementados

1. **Compactación**
   - El constructor recibe el modo `drive-in` o `drive-through`.
   - La interfaz incorpora un selector visible cuando está activa la zona 02.
   - El modo seleccionado se pasa al constructor de la escena.
   - Al cambiar de modo se reconstruye la escena para que la geometría corresponda con la selección.

2. **Bases móviles**
   - Los cuatro centros de chasis pasan a `x = -4,5 / -1,5 / 1,5 / 4,5`.
   - Los dos chasis centrales dejan una separación libre de 1,3 m entre sus bordes interiores.
   - La banda visual de calle mantiene 1,25 m y queda dentro de esa separación.
   - Los raíles longitudinales se amplían para cubrir la nueva distribución.

3. **Pallet Shuttle**
   - El shuttle se instancia una sola vez en el canal central y nivel intermedio.
   - Se omite la paleta de esa ubicación para evitar la intersección con el carro satélite.
   - El resto de ubicaciones mantiene las paletas de almacenamiento.

4. **AS/RS para paletas**
   - La paleta capturada se desplaza a la calle central, en el hueco entre niveles.
   - Se ajustan carro extractor y plataforma a la misma cota para conservar continuidad visual.
   - La paleta queda por debajo del larguero superior del nivel siguiente.

5. **Almacén autoportante**
   - El material de envolvente se configura semitransparente.
   - Los paneles de vidrio no proyectan ni reciben sombras para reducir el ocultamiento de la estructura interior.

## Pendiente explícito

- Rediseño de escalera, hueco de forjado, desembarco y transferencia de la entreplanta.
- Corrección de hotspots de Shuttle, compactación, picking y sistemas automatizados.
- Estaciones de entrada y salida conectadas en AS/RS.
- Revisión de cantilever, dinámica FIFO y APR.
- Optimización de perforaciones de puntal mediante instanciación o geometría combinada.
- Pruebas de compilación, lint, test y revisión visual en móvil y escritorio.

## Límites

Las posiciones y separaciones anteriores son coordenadas internas del modelo 3D para legibilidad. No representan cotas certificadas, tolerancias de montaje, capacidad de carga ni validación conforme a UNE-EN. La geometría continúa siendo ilustrativa y requiere revisión técnica antes de cualquier uso documental o de ingeniería.
