# GSA Visita 3D — agente desarrollador OpenAI

Este repositorio incorpora un agente externo de desarrollo ejecutado bajo demanda por GitHub Actions. No forma parte de la aplicación publicada ni añade un chatbot al producto.

## Preparación única

En GitHub, abre **Settings → Secrets and variables → Actions**:

- Añade el secreto `OPENAI_API_KEY` con una clave API de proyecto de OpenAI (nunca en el código).
- Añade la variable `OPENAI_MODEL` con un identificador de modelo que figure disponible en tu proyecto OpenAI Platform. No asumas que el nombre comercial de ChatGPT es el identificador de API.

Configura además un límite de gasto/alerta en OpenAI Platform. El agente limita cada respuesta a 6.000 tokens de salida, pero el coste de entrada depende del contexto enviado.

## Ejecutar una tarea

1. Abre **Actions → GSA AI Developer (manual)**.
2. Pulsa **Run workflow**.
3. Escribe una tarea concreta, por ejemplo: "Audita y mejora la navegación móvil sin alterar la escena 3D ni las vistas técnicas".
4. El agente lee archivos del repositorio, genera un parche y lo aplica en una rama nueva.
5. Solo abre un Pull Request en borrador si pasan `npm test`, `npm run lint` y `npm run build`.

## Límites de seguridad

- Disparo manual; no hay ejecución programada ni autónoma en segundo plano.
- No se ejecuta en cada push ni en cada PR.
- El agente solo puede modificar `src/`, `tests/`, `docs/` y `public/`.
- No puede cambiar dependencias, workflows, configuración de despliegue ni secretos.
- No se fusiona automáticamente; revisión humana obligatoria.
- Las pruebas se ejecutan en el runner de GitHub Actions, no dentro del modelo.
- No introducir datos de clientes, documentación confidencial ni información personal en las tareas.
- El contenido del repositorio se envía a OpenAI para generar el parche. No usar con código/documentos que no se esté autorizado a procesar mediante API externa.

## Estado

Piloto inicial acotado. La calidad del parche depende de la tarea, el contexto y el modelo configurado. Un PR generado no implica que la mejora sea técnicamente correcta; revisar diff, accesibilidad, funcionamiento visual y resultados de CI antes de fusionar.
