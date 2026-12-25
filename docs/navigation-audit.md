# Auditoría técnica: navegación de la visita

Revisión estática de `src/App.tsx` y seguimiento de las mejoras.

## Estado de hallazgos

1. **Gestión del foco del diálogo — implementado.** Al abrir el detalle se enfoca el botón de cierre. Escape cierra el panel y devuelve el foco al disparador HTML o, si no está disponible, al botón de la zona activa. El panel sigue siendo no modal y permite que Tab salga de él.
2. **Navegación accesible de pestañas — implementada en este cambio.** Las vistas técnicas y el selector de componentes usan activación automática, un único elemento en el orden de Tab (`tabIndex=0`), navegación con flechas izquierda/derecha y teclas Home/End. Cada pestaña referencia su panel con `aria-controls`; cada panel identifica su pestaña con `aria-labelledby`.
3. **Aislamiento del desplazamiento horizontal y vertical — implementado en este cambio.** Al cambiar la zona activa, la navegación horizontal se centra mediante `scrollTo` sobre el propio elemento `.zone-nav`, solo cuando su contenido desborda el ancho disponible. Se elimina `scrollIntoView`, que podía desplazar también la página y otros ancestros. El desplazamiento vertical de la visita y la cámara 3D no se modifican.

## Alcance de este cambio

- `src/App.tsx`: patrón de pestañas accesible y desplazamiento horizontal aislado de la barra de zonas.
- La barra solo se desplaza horizontalmente cuando desborda; no se invoca `scrollIntoView` ni se desplaza la página desde este efecto.
- No se modifica la cámara, la geometría conceptual, el cálculo de zonas ni el desplazamiento vertical de la visita.
- No se añaden dependencias.

## Comprobaciones manuales pendientes

### Diálogo y foco

1. Con teclado, recorrer la página hasta un componente y abrirlo con Enter o Espacio. Verificar que el foco pasa a «Cerrar detalle» y que el lector de pantalla identifica el diálogo y su título.
2. Dentro del panel, cambiar de componente y verificar que el foco permanece en el control utilizado. Pulsar Escape: debe cerrarse y el foco debe volver al botón que abrió el panel.
3. Repetir el cierre con «Cerrar detalle». Comprobar que Tab puede salir del panel sin cerrarlo y que Escape fuera del panel no se intercepta.
4. En móvil, tocar un marcador de la zona activa y cerrar la ficha. Verificar que el foco vuelve al botón de la zona y que el cierre no desplaza la página. Repetir la apertura mediante los botones HTML sin WebGL.

### Pestañas

5. En «Vistas técnicas», comprobar que Tab entra únicamente en la pestaña seleccionada. Usar ←/→ para cambiar de vista y Home/End para ir a la primera/última. Confirmar que el contenido del panel cambia y que el lector de pantalla anuncia la pestaña y su panel.
6. Repetir las mismas pruebas en el selector de componentes del diálogo. Confirmar que el panel de contenido queda asociado a la pestaña activa.
7. Verificar el funcionamiento con teclado en escritorio y con interacción táctil en móvil.

### Desplazamiento

8. En escritorio y móvil, recorrer la visita mediante scroll vertical y comprobar que la barra de zonas acompaña la zona activa sin provocar saltos verticales. En móvil, verificar que solo se desplaza horizontalmente la barra inferior y que la zona activa queda visible. Repetir usando los botones de zona y los marcadores 3D. En escritorio, confirmar que la barra en cuadrícula no altera el scroll de página.

Las comprobaciones de interacción requieren un navegador. CI y las pruebas automatizadas deben ejecutarse en el PR; no sustituyen esta regresión manual.
