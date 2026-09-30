import { useEffect, useState, type FormEvent } from 'react'

import type { Teacher } from '../../../domain/academic/teacher'
import type { HealthDataResult } from '../../../domain/health/healthData'
import { listTeachers } from '../../../infrastructure/academic/teacherClient'
import { getHealthData, type HealthDataFilters } from '../../../infrastructure/health/healthDataClient'
import { DateTimeValue } from '../../components/DateTimeValue'
import { Pagination } from '../../components/academic/Pagination'
import { requestMessage } from '../catalog/catalogPageSupport'

const LIMIT = 100
const RECENT_DAYS = 30
const now = new Date()
const recentFrom = new Date(now.getTime() - RECENT_DAYS * 24 * 60 * 60 * 1000)
const toLocalInput = (value: Date) => {
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60 * 1000)
  return local.toISOString().slice(0, 16)
}
const initial: HealthDataFilters = { teacherId: '', dataType: 'STEPS', from: toLocalInput(recentFrom), to: toLocalInput(now), dataOrigin: '', timeBasis: 'OCCURRED', quality: 'ALL', limit: LIMIT, offset: 0 }
const initialFilters: HealthDataFilters = { ...initial, from: recentFrom.toISOString(), to: now.toISOString() }
const toRfc = (value: string) => new Date(value).toISOString()

export function HealthDataPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [draft, setDraft] = useState(initial)
  const [filters, setFilters] = useState<HealthDataFilters>(initialFilters)
  const [result, setResult] = useState<HealthDataResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { void listTeachers().then(setTeachers).catch(() => setError('No fue posible cargar los docentes.')) }, [])
  useEffect(() => {
    let current = true
    setLoading(true)
    void getHealthData(filters).then((value) => { if (current) setResult(value) }).catch((requestError) => { if (current) setError(requestMessage(requestError, 'No fue posible consultar los datos de salud.')) }).finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [filters])

  const apply = (event: FormEvent) => {
    event.preventDefault()
    const from = new Date(draft.from)
    const to = new Date(draft.to)
    if (from >= to) { setError('La fecha inicial debe ser anterior a la fecha final.'); return }
    if (to.getTime() - from.getTime() > 31 * 24 * 60 * 60 * 1000) { setError('El rango no puede superar 31 días.'); return }
    setError(null)
    setFilters({ ...draft, from: toRfc(draft.from), to: toRfc(draft.to), offset: 0 })
  }

  return <section className="resource-page">
    <div className="resource-heading"><div><p className="eyebrow">Consulta administrativa</p><h1>Datos de salud Wear</h1></div></div>
    <p className="readonly-note">Consulta de frecuencia cardíaca y pasos recibidos desde Health Connect. El rango usa intervalo [desde, hasta) y no puede superar 31 días.</p>
    <form className="filters health-data-filters" onSubmit={apply}>
      <label>Docente<select value={draft.teacherId} onChange={(event) => setDraft({ ...draft, teacherId: event.target.value })}><option value="">Todos</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.email}</option>)}</select></label>
      <label>Tipo<select value={draft.dataType} onChange={(event) => setDraft({ ...draft, dataType: event.target.value as HealthDataFilters['dataType'] })}><option value="STEPS">Pasos</option><option value="HEART_RATE">Frecuencia cardíaca</option></select></label>
      <label>Desde<input required type="datetime-local" value={draft.from} onChange={(event) => setDraft({ ...draft, from: event.target.value })} /></label>
      <label>Hasta<input required type="datetime-local" value={draft.to} onChange={(event) => setDraft({ ...draft, to: event.target.value })} /></label>
      <label>Origen<input value={draft.dataOrigin} onChange={(event) => setDraft({ ...draft, dataOrigin: event.target.value })} placeholder="Paquete de aplicación" /></label>
      <label>Base temporal<select value={draft.timeBasis} onChange={(event) => setDraft({ ...draft, timeBasis: event.target.value as HealthDataFilters['timeBasis'] })}><option value="OCCURRED">Ocurrencia</option><option value="RECORDED">Registro</option></select></label>
      <label>Calidad<select value={draft.quality} onChange={(event) => setDraft({ ...draft, quality: event.target.value as HealthDataFilters['quality'] })}><option value="ALL">Todos</option><option value="FLAGGED">Marcados</option><option value="UNFLAGGED">Sin marcar</option></select></label>
      <button className="primary-button" disabled={loading}>{loading ? 'Consultando…' : 'Consultar'}</button>
    </form>
    {error && <p className="alert error">{error}</p>}
    {result && <p className="readonly-note">Docente: {result.teacher_email ?? result.teacher_id ?? 'Todos'} · Tipo: {result.data_type}</p>}
    <div className="table-container"><table><thead><tr><th>Docente</th><th>Registrado</th><th>Calidad</th><th>Registro recibido</th></tr></thead><tbody>
      {!loading && !result?.items.length && <tr><td colSpan={4} className="table-empty">No hay datos en el rango consultado.</td></tr>}
      {result?.items.map((item) => <tr key={item.id}><td>{item.teacher_email ?? item.teacher_id ?? result.teacher_email ?? result.teacher_id ?? '—'}</td><td><DateTimeValue value={item.recorded_at} /></td><td>{item.quality_flags.join(', ') || 'Sin marcas'}</td><td><pre className="json-value">{JSON.stringify(item.record, null, 2)}</pre></td></tr>)}
    </tbody></table>{loading && <p className="table-loading">Consultando datos de salud…</p>}</div>
    {result && <Pagination offset={result.offset} limit={result.limit} itemCount={result.items.length} disabled={loading} onOffsetChange={(offset) => setFilters({ ...filters, offset })} />}
  </section>
}
