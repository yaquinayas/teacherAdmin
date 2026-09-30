# Decisiones técnicas

## 2026-09-29 — Identificación visual de docentes

- Contextos de enseñanza, sugerencias y sesiones muestran `teacher_email` como identificador principal del docente.
- El UUID `teacher_id` se conserva visible como dato técnico para soporte y como respaldo cuando `teacher_email` es nulo.
- Los filtros y solicitudes continúan utilizando `teacher_id`; el contrato actual no permite filtrar por email ni listar docentes desde activity service.
- `teacher_email` se modela como anulable para soportar registros históricos anteriores a la sincronización local del docente.

## 2026-09-29 — Selección de docentes

- Los selectores de contextos y sugerencias cargan docentes desde `GET /teachers` en activity service.
- El email se presenta como etiqueta y el UUID `id` se conserva como valor de filtros y formularios.
- Sesiones no incorpora un selector de docente porque su listado no admite el filtro `teacher_id`.

## 2026-09-29 — Contención de formularios y filtros

- Los controles de filtros y formularios limitan su ancho al contenedor para evitar que opciones extensas desborden modales o cuadrículas.
- Los filtros de sesiones usan columnas responsivas para adaptarse a anchos intermedios y móviles.
- No se agrega un filtro de docente a sesiones mientras `GET /activity-sessions` no documente soporte para `teacher_id`.
