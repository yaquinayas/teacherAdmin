import { useCallback, useEffect, useState, type FormEvent } from 'react'

import type { Teacher } from '../../../domain/academic/teacher'
import type { TelemetrySession, TelemetryTimelinePage } from '../../../domain/telemetry/telemetrySession'
import { listTeachers } from '../../../infrastructure/academic/teacherClient'
import { getTelemetrySession, getTelemetryTimeline, listTelemetrySessions, type TelemetrySessionFilters, type TelemetryTimelineFilters } from '../../../infrastructure/telemetry/telemetrySessionClient'
import { DateTimeValue } from '../../components/DateTimeValue'
import { requestMessage } from '../catalog/catalogPageSupport'

const PAGE_SIZE = 20
const initial: TelemetrySessionFilters = { teacherId: '', status: '', startedFrom: '', startedTo: '', page: 1, pageSize: PAGE_SIZE }
const initialTimeline: TelemetryTimelineFilters = { eventType: '', occurredFrom: '', occurredTo: '', page: 1, pageSize: PAGE_SIZE }
const toRfc = (value: string) => value ? new Date(value).toISOString() : ''
const duration = (value: number | null) => value === null ? '—' : `${value} s`

export function TelemetrySessionsPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [items, setItems] = useState<TelemetrySession[]>([])
  const [draft, setDraft] = useState(initial)
  const [filters, setFilters] = useState(initial)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<TelemetrySession | null>(null)
  const [timeline, setTimeline] = useState<TelemetryTimelinePage | null>(null)
  const [timelineDraft, setTimelineDraft] = useState(initialTimeline)
  const [timelineFilters, setTimelineFilters] = useState(initialTimeline)
  const [timelineLoading, setTimelineLoading] = useState(false)

  const load = useCallback(async () => {
    try {
      const result = await listTelemetrySessions(filters)
      setItems(result.items)
      setTotal(result.total)
    } catch (requestError) {
      setError(requestMessage(requestError, 'No fue posible cargar las sesiones de telemetría.'))
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { void listTeachers().then(setTeachers).catch(() => setError('No fue posible cargar los docentes.')) }, [])
  useEffect(() => { void load() }, [load])

  const apply = (event: FormEvent) => {
    event.preventDefault()
    if (draft.startedFrom && draft.startedTo && draft.startedFrom > draft.startedTo) {
      setError('La fecha inicial debe ser anterior o igual a la fecha final.')
      return
    }
    setError(null)
    setLoading(true)
    setFilters({ ...draft, startedFrom: toRfc(draft.startedFrom), startedTo: toRfc(draft.startedTo), page: 1 })
  }

  const view = async (id: string) => {
    setTimelineLoading(true)
    setTimelineDraft(initialTimeline)
    setTimelineFilters(initialTimeline)
    try {
      const [session, events] = await Promise.all([getTelemetrySession(id), getTelemetryTimeline(id, initialTimeline)])
      setSelected(session)
      setTimeline(events)
    }
    catch (requestError) { setError(requestMessage(requestError, 'No fue posible consultar la sesión de telemetría.')) }
    finally { setTimelineLoading(false) }
  }

  const loadTimeline = async (next: TelemetryTimelineFilters) => {
    if (!selected) return
    setTimelineLoading(true)
    setError(null)
    try {
      setTimeline(await getTelemetryTimeline(selected.id, next))
      setTimelineFilters(next)
    } catch (requestError) {
      setError(requestMessage(requestError, 'No fue posible cargar la línea de tiempo.'))
    } finally { setTimelineLoading(false) }
  }

  const applyTimeline = (event: FormEvent) => {
    event.preventDefault()
    if (timelineDraft.occurredFrom && timelineDraft.occurredTo && timelineDraft.occurredFrom > timelineDraft.occurredTo) {
      setError('La fecha inicial de eventos debe ser anterior o igual a la fecha final.')
      return
    }
    void loadTimeline({ ...timelineDraft, occurredFrom: toRfc(timelineDraft.occurredFrom), occurredTo: toRfc(timelineDraft.occurredTo), page: 1 })
  }

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return <section className="resource-page">
    <div className="resource-heading"><div><p className="eyebrow">Consulta administrativa</p><h1>Telemetría</h1></div></div>
    <p className="readonly-note">Vista administrativa de solo lectura. Las consultas requieren un JWT con el permiso administrativo configurado.</p>
    <form className="filters telemetry-filters" onSubmit={apply}>
      <label>Docente<select value={draft.teacherId} onChange={(event) => setDraft({ ...draft, teacherId: event.target.value })}><option value="">Todos</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.email}</option>)}</select></label>
      <label>Estado<select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}><option value="">Todos</option>{['ACTIVE', 'COMPLETED', 'CRASHED'].map((status) => <option key={status}>{status}</option>)}</select></label>
      <label>Inicio desde<input type="datetime-local" value={draft.startedFrom} onChange={(event) => setDraft({ ...draft, startedFrom: event.target.value })} /></label>
      <label>Inicio hasta<input type="datetime-local" value={draft.startedTo} onChange={(event) => setDraft({ ...draft, startedTo: event.target.value })} /></label>
      <button className="primary-button">Aplicar filtros</button>
    </form>
    {error && <p className="alert error">{error}</p>}
    <div className="table-container"><table><thead><tr><th>Docente</th><th>Estado</th><th>Origen</th><th>Inicio</th><th>Fin</th><th>Duración</th><th>Acciones</th></tr></thead><tbody>
      {!loading && !items.length && <tr><td colSpan={7} className="table-empty">No hay sesiones de telemetría.</td></tr>}
      {items.map((item) => <tr key={item.id}><td>{item.teacher_email ?? item.teacher_id}</td><td><span className={`status-badge status-${item.status.toLowerCase()}`}>{item.status}</span></td><td>{item.source}</td><td><DateTimeValue value={item.started_at} /></td><td><DateTimeValue value={item.ended_at} /></td><td>{duration(item.total_duration_seconds)}</td><td className="table-actions"><button onClick={() => void view(item.id)}>Consultar</button></td></tr>)}
    </tbody></table>{loading && <p className="table-loading">Cargando telemetría…</p>}</div>
    <div className="pagination"><span>{total ? `${total} sesiones · página ${filters.page} de ${pageCount}` : 'Sin resultados'}</span><div><button disabled={loading || filters.page <= 1} onClick={() => { setLoading(true); setFilters({ ...filters, page: filters.page - 1 }) }}>Anterior</button><button disabled={loading || filters.page >= pageCount} onClick={() => { setLoading(true); setFilters({ ...filters, page: filters.page + 1 }) }}>Siguiente</button></div></div>
    {selected && <div className="modal-backdrop detail-backdrop"><section className="modal session-detail"><div className="resource-heading"><div><p className="eyebrow">Telemetría</p><h2>Detalle de sesión</h2></div><button onClick={() => setSelected(null)}>Cerrar</button></div><dl className="detail-list session-summary-grid"><dt>ID</dt><dd><code>{selected.id}</code></dd><dt>Docente</dt><dd>{selected.teacher_email ?? '—'}<br /><code>{selected.teacher_id}</code></dd><dt>Definición</dt><dd><code>{selected.telemetry_definition_id}</code></dd><dt>Estado</dt><dd>{selected.status}</dd><dt>Origen</dt><dd>{selected.source}</dd><dt>Inicio</dt><dd><DateTimeValue value={selected.started_at} /></dd><dt>Fin</dt><dd><DateTimeValue value={selected.ended_at} /></dd><dt>Duración</dt><dd>{duration(selected.total_duration_seconds)}</dd><dt>Versión</dt><dd>{selected.version}</dd><dt>Contexto</dt><dd><pre className="json-value">{JSON.stringify(selected.context_json, null, 2)}</pre></dd></dl>
      <h3>Línea de tiempo ({timeline?.total ?? 0})</h3>
      <form className="filters telemetry-timeline-filters" onSubmit={applyTimeline}><label>Tipo de evento<input value={timelineDraft.eventType} onChange={(event) => setTimelineDraft({ ...timelineDraft, eventType: event.target.value })} /></label><label>Ocurrido desde<input type="datetime-local" value={timelineDraft.occurredFrom} onChange={(event) => setTimelineDraft({ ...timelineDraft, occurredFrom: event.target.value })} /></label><label>Ocurrido hasta<input type="datetime-local" value={timelineDraft.occurredTo} onChange={(event) => setTimelineDraft({ ...timelineDraft, occurredTo: event.target.value })} /></label><button className="primary-button" disabled={timelineLoading}>Aplicar</button></form>
      <div className="timeline events">{timeline?.items.map((item, index) => <article key={item.id}><span className="timeline-index">{(timeline.page - 1) * timeline.page_size + index + 1}</span><div><strong>{item.event_type}</strong><p><DateTimeValue value={item.occurred_at} />{item.application_name ? ` · ${item.application_name}` : ''}{item.domain ? ` · ${item.domain}` : ''}</p>{item.url && <p>URL: <code>{item.url}</code></p>}<pre className="json-value">{JSON.stringify(item.metadata_json, null, 2)}</pre></div></article>)}{!timelineLoading && !timeline?.items.length && <p>No hay eventos para los filtros seleccionados.</p>}{timelineLoading && <p>Cargando eventos…</p>}</div>
      {timeline && <div className="pagination"><span>{timeline.total ? `Página ${timeline.page} de ${Math.max(1, Math.ceil(timeline.total / timeline.page_size))}` : 'Sin eventos'}</span><div><button disabled={timelineLoading || timeline.page <= 1} onClick={() => void loadTimeline({ ...timelineFilters, page: timeline.page - 1 })}>Anterior</button><button disabled={timelineLoading || timeline.page * timeline.page_size >= timeline.total} onClick={() => void loadTimeline({ ...timelineFilters, page: timeline.page + 1 })}>Siguiente</button></div></div>}
    </section></div>}
  </section>
}
