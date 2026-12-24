# Ajustes de encuadre móvil — V6.4

## Objetivo
Mejorar la lectura de los sistemas en teléfonos en orientación vertical, sin alterar la trayectoria de cámara de escritorio ni la secuencia de navegación.

## Cambios
- Se amplía el campo de visión móvil de 52° a 58°.
- Se aleja el punto de cámara móvil de cada sistema para reducir recortes laterales en pantallas estrechas.
- Se eleva ligeramente la cámara para conservar la lectura de altura de los bastidores.
- Se mantiene sin cambios el encuadre de escritorio.
- En móvil vertical, el canvas vuelve a aceptar eventos de puntero para permitir seleccionar hotspots 3D táctiles.
- Se ajustan los márgenes de la ficha de zona, panel de detalle y controles inferiores, respetando el área segura del dispositivo.

## Validación pendiente
La compilación y CI deben ejecutarse en GitHub Actions. La revisión visual debe realizarse en móvil vertical y horizontal, además de escritorio. Comprobar especialmente que los sistemas extremos no queden recortados y que los hotspots puedan seleccionarse sin interferir con el desplazamiento vertical.

## Alcance y límites
Estos cambios son de presentación e interacción. No modifican la geometría de los sistemas, sus dimensiones conceptuales ni datos de capacidad. La geometría continúa siendo ilustrativa y no sustituye planos ni cálculo técnico.
