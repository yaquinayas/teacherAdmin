# Decisiones técnicas

## 2026-09-29 — Identificación visual de docentes

- Contextos de enseñanza, sugerencias y sesiones muestran `teacher_email` como identificador principal del docente.
- El UUID `teacher_id` se conserva visible como dato técnico para soporte y como respaldo cuando `teacher_email` es nulo.
- Los filtros y solicitudes continúan utilizando `teacher_id`; el contrato actual no permite filtrar por email ni listar docentes desde activity service.
- `teacher_email` se modela como anulable para soportar registros históricos anteriores a la sincronización local del docente.

## 2026-09-29 — Selección de docentes

- Los selectores de contextos y sugerencias cargan docentes desde `GET /teachers` en activity service.
- El email se presenta como etiqueta y el UUID `id` se conserva como valor de filtros y formularios.
- Sesiones carga el mismo listado de docentes y envía el UUID seleccionado mediante el filtro `teacher_id`.

## 2026-09-29 — Contención de formularios y filtros

- Los controles de filtros y formularios limitan su ancho al contenedor para evitar que opciones extensas desborden modales o cuadrículas.
- Los filtros de sesiones usan columnas responsivas para adaptarse a anchos intermedios y móviles.
- El selector de docente se integra en la cuadrícula responsiva de filtros de sesiones.

## 2026-09-30 — Módulos de telemetría y Wear

- Telemetría usa una URL independiente configurada mediante `VITE_TELEMETRY_API_BASE_URL` porque corresponde a otro servicio.
- El cliente de telemetría transmite el JWT mediante el flujo HTTP autenticado porque sus endpoints exigen el permiso administrativo configurado.
- Wear consulta `GET /health-data` desde su propio servicio, configurado mediante `VITE_WEAR_API_BASE_URL`; exige tipo y rango de hasta 31 días, mientras el docente es opcional para administradores.
- Los registros variables de telemetría y salud se presentan como JSON de solo lectura para no asumir campos no documentados.
- Wear carga al abrir los pasos de todos los docentes de los últimos 30 días; el backend los ordena desde el registro más reciente.
- El detalle de telemetría consulta una línea de tiempo paginada y filtrable, conservando el orden descendente entregado por el backend.
