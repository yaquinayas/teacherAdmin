# Decisiones técnicas

## 2026-09-29 — Identificación visual de docentes

- Contextos de enseñanza, sugerencias y sesiones muestran `teacher_email` como identificador principal del docente.
- El UUID `teacher_id` se conserva visible como dato técnico para soporte y como respaldo cuando `teacher_email` es nulo.
- Los filtros y solicitudes continúan utilizando `teacher_id`; el contrato actual no permite filtrar por email ni listar docentes desde activity service.
- `teacher_email` se modela como anulable para soportar registros históricos anteriores a la sincronización local del docente.
