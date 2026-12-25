# Auditoría técnica: navegación de la visita

Revisión estática de `src/App.tsx`. Orden de prioridad:

1. **El diálogo de componentes no gestiona el foco.** Al abrir la ficha, los controles quedan lejos del disparador en el orden del documento. No hay cierre con Escape ni retorno explícito del foco. Es la prioridad porque afecta al acceso por teclado al contenido contextual de todas las zonas, incluido el acceso mediante HTML sin WebGL.
2. **Las pestañas anuncian una interacción que no implementan por completo.** Tanto las vistas técnicas como el selector interno de componentes usan `role="tablist"` y `role="tab"`, pero todos los botones quedan en la secuencia de Tab y no se puede recorrer el selector con flechas. Queda pendiente revisar también la asociación de pestañas y paneles.
3. **La navegación horizontal y el desplazamiento de página no están aislados.** El efecto de zona activa llama a `scrollIntoView` en cada cambio, incluso cuando se origina al desplazar la visita. La llamada puede desplazar ancestros además de la barra horizontal, mientras los botones de zona ya controlan el desplazamiento vertical con `window.scrollTo`. Hay que comprobar si compiten en los distintos tamaños de pantalla antes de cambiar el recorrido.

## Resumen para PR en borrador

- `src/App.tsx`: al abrir el detalle se enfoca el botón de cierre. Escape dentro del panel y el botón de cierre devuelven el foco al disparador HTML o, si no está disponible, al botón de la zona activa. El panel sigue siendo no modal y no atrapa el foco.
- `docs/navigation-audit.md`: hallazgos priorizados y procedimiento de regresión.
- Alcance: no se modifica el cierre automático por cambio de zona, la geometría conceptual, la cámara ni las vistas técnicas. No se implementan los hallazgos 2 y 3.

## Comprobación pendiente

1. Con teclado, recorrer la página hasta un componente y abrirlo con Enter o Espacio. Verificar que el foco pasa a «Cerrar detalle» y que el lector de pantalla identifica el diálogo y su título.
2. Dentro del panel, cambiar de componente y verificar que el foco permanece en el control utilizado. Pulsar Escape: debe cerrarse y el foco debe volver al botón que abrió el panel, no al correspondiente al último componente mostrado.
3. Repetir el cierre activando «Cerrar detalle». Comprobar que Tab puede salir del panel sin cerrarlo y que Escape fuera del panel no se intercepta.
4. En móvil, tocar un marcador de la zona activa y cerrar la ficha. Verificar que el foco vuelve al botón de la zona y que el cierre no desplaza la página. Repetir la apertura mediante los botones HTML sin WebGL.

Estos casos requieren un navegador; no se añaden dependencias de prueba. Quedan pendientes `npm test`, `npm run lint`, `npm run build` y la revisión manual anterior.

La entrega es un parche: no se ha ejecutado CI ni abierto un PR desde este contexto. El workflow manual documentado en `docs/AI_DEVELOPER.md` abre el borrador si pasan las comprobaciones; la revisión y cualquier fusión quedan fuera de esta entrega.
