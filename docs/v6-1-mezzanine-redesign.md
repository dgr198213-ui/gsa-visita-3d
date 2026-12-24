# GSA Visita 3D · V6.1 — rediseño de entreplanta

**Rama:** `feat/v6-1-mezzanine-redesign`  
**Base:** `main` en `faae1fe0a75d394e3af5ebf6bbad9ab1d0b32a26`  
**Alcance:** geometría ilustrativa de acceso peatonal, forjado y transferencia de paletas.

## Cambios

1. **Forjado modular**
   - Se sustituye la placa continua por paneles modulares.
   - Se dejan huecos físicos diferenciados para escalera y transferencia.
   - Se conserva la estructura portante perimetral y las vigas principales.

2. **Escalera**
   - Se representan 16 peldaños con huella y contrahuella paramétricas.
   - Se añaden largueros, doble pasamanos inclinado y montantes.
   - La escalera desembarca en una zona diferenciada del hueco de transferencia.
   - Se elimina la lectura de rampa lisa que tenía el modelo anterior.
- La relación entre desarrollo horizontal y desnivel produce una inclinación visual aproximada de 37,7°; es una decisión gráfica, no un criterio de dimensionamiento.

3. **Protecciones**
   - Barandilla perimetral con pasamanos superior y travesaño intermedio.
   - Rodapié diferenciado en el perímetro y en los bordes de los huecos.
   - La abertura de desembarco no queda bloqueada por la barandilla frontal.

4. **Transferencia**
   - Hueco separado del acceso peatonal.
   - Perímetro señalizado y puerta representada cerrada, con travesaños y diagonal de refuerzo visual.

5. **Mantenibilidad**
   - Parámetros aislados en `src/experience/mezzanineLayout.ts`.
   - Pruebas unitarias para referencias de barandilla/rodapié, pendiente representativa de escalera y separación entre huecos.

## Referencia documental

El *Manual Técnico de Dibujo e Ingeniería de Sistemas de Almacenaje Industrial*, apartado 5.3 (página 9 del PDF), indica representar:
- Barandillas de protección de 1000 mm.
- Rodapié de 150 mm.
- Escaleras de acceso de paso inclinado.
- Puertas basculantes o correderas para el trasvase seguro de paletas.

Estos valores se reflejan como referencias de dibujo del manual, no como certificación de diseño ni comprobación normativa.

## Validación pendiente

- Ejecutar CI: `npm test`, `npm run lint` y `npm run build`.
- Inspeccionar visualmente el modelo en móvil y escritorio.
- Confirmar que no hay intersecciones entre peldaños, barandillas, vigas y paneles.
- Revisar la lectura del mecanismo de puerta y la zona libre de transferencia.

## Límites técnicos

La geometría utiliza coordenadas internas de Three.js y es exclusivamente ilustrativa. No sustituye planos de fabricación, cálculo estructural, estudio de evacuación, evaluación de riesgos ni validación de conformidad normativa. Las dimensiones reales deben proceder de la documentación del proyecto y de la solución aprobada.
