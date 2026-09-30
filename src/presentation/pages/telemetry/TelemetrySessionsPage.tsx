import { useCallback, useEffect, useState, type FormEvent } from 'react'

import type { Teacher } from '../../../domain/academic/teacher'
import type { TelemetrySession } from '../../../domain/telemetry/telemetrySession'
import { listTeachers } from '../../../infrastructure/academic/teacherClient'
import { getTelemetrySession, listTelemetrySessions, type TelemetrySessionFilters } from '../../../infrastructure/telemetry/telemetrySessionClient'
import { DateTimeValue } from '../../components/DateTimeValue'
import { requestMessage } from '../catalog/catalogPageSupport'

const PAGE_SIZE = 20
const initial: TelemetrySessionFilters = { teacherId: '', status: '', startedFrom: '', startedTo: '', page: 1, pageSize: PAGE_SIZE }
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
    try { setSelected(await getTelemetrySession(id)) }
    catch (requestError) { setError(requestMessage(requestError, 'No fue posible consultar la sesión de telemetría.')) }
  }

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return <section className="resource-page">
    <div className="resource-heading"><div><p className="eyebrow">Consulta administrativa</p><h1>Telemetría</h1></div></div>
    <p className="context-warning">El servicio de telemetría todavía no protege estas rutas con autorización. No debe exponerse públicamente hasta implementar el middleware administrativo.</p>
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
    {selected && <div className="modal-backdrop detail-backdrop"><section className="modal wide-modal"><h2>Detalle de telemetría</h2><dl className="detail-list"><dt>ID</dt><dd><code>{selected.id}</code></dd><dt>Docente</dt><dd>{selected.teacher_email ?? '—'}<br /><code>{selected.teacher_id}</code></dd><dt>Definición</dt><dd><code>{selected.telemetry_definition_id}</code></dd><dt>Estado</dt><dd>{selected.status}</dd><dt>Origen</dt><dd>{selected.source}</dd><dt>Inicio</dt><dd><DateTimeValue value={selected.started_at} /></dd><dt>Fin</dt><dd><DateTimeValue value={selected.ended_at} /></dd><dt>Duración</dt><dd>{duration(selected.total_duration_seconds)}</dd><dt>Versión</dt><dd>{selected.version}</dd><dt>Contexto</dt><dd><pre className="json-value">{JSON.stringify(selected.context_json, null, 2)}</pre></dd></dl><div className="form-actions"><button onClick={() => setSelected(null)}>Cerrar</button></div></section></div>}
  </section>
}
