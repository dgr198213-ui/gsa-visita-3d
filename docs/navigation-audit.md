# Auditoría técnica de navegación y experiencia móvil

## Hallazgos por prioridad

1. **Detalle de componentes: el diálogo no gestionaba el foco.** Al abrirlo desde un botón HTML, el foco permanecía en el botón y la navegación secuencial atravesaba otros controles antes de llegar al detalle. No se podía cerrar con Escape ni se devolvía el foco al cerrar. Es la prioridad porque afecta a todos los sistemas y también a la vía HTML alternativa al canvas.
2. **La sincronización de la barra puede mover el documento.** En `App.tsx`, cada cambio de zona llama a `scrollIntoView` sobre el botón activo. `block: "nearest"` no limita la operación al eje horizontal ni a la barra: el navegador también puede desplazar el documento. Conviene reproducirlo en móvil y comprobar si interfiere con el recorrido por desplazamiento antes de cambiarlo.
3. **La selección de zona y componente tiene rutas que pueden contradecirse.** `choose` y `onHotspotSelect` duplican el cálculo del destino de desplazamiento, mientras que un efecto borra el componente al cambiar `activeId`. Si un callback cambia ambos valores en la misma actualización, el efecto puede descartar el componente recién seleccionado. Queda pendiente unificar estas transiciones y verificar el contrato con la escena.

## Resumen para el PR en borrador

- `src/App.tsx`: el detalle sigue siendo un diálogo no modal. Al abrirlo, el foco pasa a «Cerrar detalle». Ese botón y Escape desde el panel devuelven el foco al botón de origen o, si no hay un botón de origen disponible, a la zona activa. Los cambios de componente dentro del panel no reinician el foco. No se altera la navegación por desplazamiento ni se modifica la geometría conceptual o el catálogo.
- `docs/navigation-audit.md`: registra los hallazgos, las pruebas manuales y las limitaciones.

## Pruebas y limitaciones

Comprobaciones automatizadas pendientes en el runner: `npm test`, `npm run lint` y `npm run build`. Esta auditoría se basa en el código incluido; no se han ejecutado comandos ni verificaciones en navegador desde esta revisión. La creación del PR en borrador corresponde al flujo manual documentado en `docs/AI_DEVELOPER.md`, tras las comprobaciones; no se solicita fusión.

Pruebas manuales para la revisión:

- Con teclado, abrir un componente desde la ficha. Verificar que el foco pasa a «Cerrar detalle», que Escape cierra y que el foco vuelve al mismo botón sin desplazar la página. Repetir accionando el botón de cierre.
- Con el panel abierto, cambiar de componente desde sus controles. Comprobar que el foco permanece en el control activado y que Escape sigue cerrando. Verificar que Tab puede salir del panel, ya que no es modal.
- Abrir desde un marcador 3D de la zona activa, cerrar y comprobar que el foco vuelve al botón de esa zona. Repetir con pantalla táctil en orientación vertical y comprobar que enfocar el cierre no produce un salto adicional de desplazamiento.
- Sin WebGL, repetir la apertura y el cierre con los botones HTML. Con lector de pantalla, comprobar que se anuncia el diálogo con el nombre del componente al entrar.

El cierre implícito al cambiar de zona mantiene su comportamiento previo. Los hallazgos 2 y 3 no se han modificado.
