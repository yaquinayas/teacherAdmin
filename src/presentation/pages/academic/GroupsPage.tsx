import { useCallback, useEffect, useState, type FormEvent } from 'react'

import type { Course } from '../../../domain/academic/course'
import type { AcademicGroup, UpdateGroupInput } from '../../../domain/academic/group'
import { listCourses } from '../../../infrastructure/academic/courseClient'
import {
  createGroup, deleteGroup, getGroup, listGroups, setGroupStatus, updateGroup,
} from '../../../infrastructure/academic/groupClient'
import { HttpError } from '../../../infrastructure/http/httpError'
import { AcademicFilters } from '../../components/academic/AcademicFilters'
import { Pagination } from '../../components/academic/Pagination'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'

const LIMIT = 20
const emptyInput: UpdateGroupInput = { code: '', name: '' }
const message = (error: unknown, conflict: string) => error instanceof HttpError && error.status === 409
  ? conflict : error instanceof Error ? error.message : 'No fue posible completar la operación.'

export function GroupsPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [courseId, setCourseId] = useState('')
  const [items, setItems] = useState<AcademicGroup[]>([])
  const [search, setSearch] = useState('')
  const [active, setActive] = useState('')
  const [offset, setOffset] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [mode, setMode] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<AcademicGroup | null>(null)
  const [form, setForm] = useState<UpdateGroupInput>(emptyInput)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const debouncedSearch = useDebouncedValue(search, 350)
  const selectedCourse = courses.find((course) => course.id === courseId)

  const reloadCourses = useCallback(async () => {
    const result = await listCourses({ active: '', search: '', limit: 100, offset: 0 })
    setCourses(result)
    return result
  }, [])
  const loadItems = useCallback(async () => {
    if (!courseId) return
    try { setItems(await listGroups(courseId, { active, search: debouncedSearch, limit: LIMIT, offset })) }
    catch (requestError) { setError(message(requestError, 'No fue posible cargar los grupos.')) }
    finally { setIsLoading(false) }
  }, [active, courseId, debouncedSearch, offset])

  useEffect(() => { void listCourses({ active: '', search: '', limit: 100, offset: 0 }).then(setCourses).catch(() => setError('No fue posible cargar los cursos.')) }, [])
  useEffect(() => {
    if (!courseId) return
    let current = true
    void listGroups(courseId, { active, search: debouncedSearch, limit: LIMIT, offset })
      .then((result) => { if (current) setItems(result) })
      .catch((requestError: unknown) => { if (current) setError(message(requestError, 'No fue posible cargar los grupos.')) })
      .finally(() => { if (current) setIsLoading(false) })
    return () => { current = false }
  }, [active, courseId, debouncedSearch, offset])

  const chooseCourse = (value: string) => { setCourseId(value); setItems([]); setOffset(0); setSearch(''); setActive(''); setError(null); setIsLoading(Boolean(value)) }
  const filter = (setter: (value: string) => void, value: string) => { setter(value); setOffset(0); setIsLoading(true) }
  const openCreate = async () => {
    setError(null)
    try {
      const currentCourses = await reloadCourses()
      if (!currentCourses.some((course) => course.id === courseId && course.active)) { setError('Seleccione un curso activo para crear un grupo.'); return }
      setSelected(null); setForm(emptyInput); setMode('create')
    } catch (requestError) { setError(message(requestError, 'No fue posible validar el curso.')) }
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setIsSubmitting(true); setError(null)
    const input = { code: form.code.trim().toUpperCase(), name: form.name.trim() }
    try {
      if (mode === 'edit' && selected) { await updateGroup(selected.id, input); setNotice('Grupo actualizado.') }
      else { await createGroup({ course_id: courseId, ...input }); setNotice('Grupo creado.') }
      setMode(null); setSelected(null); await loadItems()
    } catch (requestError) { setError(message(requestError, 'El grupo entra en conflicto con datos existentes.')) }
    finally { setIsSubmitting(false) }
  }
  const view = async (id: string) => { setError(null); try { setSelected(await getGroup(id)) } catch (requestError) { setError(message(requestError, 'No fue posible consultar el grupo.')) } }
  const toggle = async (item: AcademicGroup) => {
    setError(null)
    try {
      if (!item.active) {
        const currentCourses = await reloadCourses()
        if (!currentCourses.some((course) => course.id === item.course_id && course.active)) { setError('No se puede reactivar: el curso padre está inactivo o no existe.'); return }
      }
      await setGroupStatus(item.id, !item.active); setNotice(item.active ? 'Grupo inactivado.' : 'Grupo activado.'); await loadItems()
    } catch (requestError) { setError(message(requestError, 'No fue posible cambiar el estado del grupo.')) }
  }
  const remove = async (item: AcademicGroup) => {
    if (!window.confirm(`¿Eliminar físicamente el grupo ${item.code}? Se recomienda inactivarlo.`)) return
    setError(null)
    try { await deleteGroup(item.id); setNotice('Grupo eliminado.'); await loadItems() }
    catch (requestError) { setError(message(requestError, 'No se puede eliminar porque tiene contextos, disponibilidades o sesiones asociados.')) }
  }

  return <section className="resource-page" aria-labelledby="groups-title">
    <div className="resource-heading"><div><p className="eyebrow">Configuración académica</p><h1 id="groups-title">Grupos</h1></div><button type="button" className="primary-button" disabled={!selectedCourse?.active} onClick={() => void openCreate()}>Crear grupo</button></div>
    <div className="parent-selector"><label>1. Seleccione un curso<select value={courseId} onChange={(event) => chooseCourse(event.target.value)}><option value="">Seleccione un curso</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.code} — {course.name}{course.active ? '' : ' (inactivo)'}</option>)}</select></label>{selectedCourse && !selectedCourse.active && <p>El curso está inactivo. Puede consultar sus grupos, pero no crear ni reactivar.</p>}</div>
    {courseId && <AcademicFilters search={search} active={active} onSearchChange={(value) => filter(setSearch, value)} onActiveChange={(value) => filter(setActive, value)} />}
    {error && <p className="alert error" role="alert">{error}</p>}{notice && <p className="alert success" role="status">{notice}</p>}
    {!courseId ? <div className="empty-state"><h2>Curso requerido</h2><p>Seleccione primero un curso para consultar sus grupos.</p></div> : <><div className="table-container"><table><thead><tr><th>Código</th><th>Nombre</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{!isLoading && !items.length && <tr><td colSpan={4} className="table-empty">No hay resultados.</td></tr>}{items.map((item) => <tr key={item.id}><td><code>{item.code}</code></td><td>{item.name}</td><td><span className={`status-badge ${item.active ? 'active' : 'inactive'}`}>{item.active ? 'Activo' : 'Inactivo'}</span></td><td className="table-actions"><button type="button" onClick={() => void view(item.id)}>Consultar</button><button type="button" onClick={() => { setSelected(item); setForm({ code: item.code, name: item.name }); setMode('edit') }}>Editar</button><button type="button" onClick={() => void toggle(item)}>{item.active ? 'Inactivar' : 'Activar'}</button><button type="button" className="danger-action" onClick={() => void remove(item)}>Eliminar</button></td></tr>)}</tbody></table>{isLoading && <p className="table-loading">Cargando grupos…</p>}</div><Pagination offset={offset} limit={LIMIT} itemCount={items.length} disabled={isLoading} onOffsetChange={(value) => { setIsLoading(true); setOffset(value) }} /></>}
    {mode && <div className="modal-backdrop" role="presentation"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="group-form-title"><h2 id="group-form-title">{mode === 'create' ? 'Crear grupo' : 'Editar grupo'}</h2><p className="form-note">Curso: {selectedCourse?.code} — {selectedCourse?.name}. El curso no puede cambiarse mediante edición.</p><form className="resource-form" onSubmit={submit}><label>Código<input required maxLength={100} pattern="[A-Za-z0-9_-]+" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /></label><label>Nombre<input required maxLength={255} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><div className="form-actions"><button type="button" onClick={() => setMode(null)}>Cancelar</button><button type="submit" className="primary-button" disabled={isSubmitting}>{isSubmitting ? 'Guardando…' : 'Guardar'}</button></div></form></section></div>}
    {selected && !mode && <div className="modal-backdrop" role="presentation"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="group-detail"><h2 id="group-detail">Detalle del grupo</h2><dl className="detail-list"><dt>ID</dt><dd><code>{selected.id}</code></dd><dt>Curso</dt><dd><code>{selected.course_id}</code></dd><dt>Código</dt><dd>{selected.code}</dd><dt>Nombre</dt><dd>{selected.name}</dd><dt>Estado</dt><dd>{selected.active ? 'Activo' : 'Inactivo'}</dd></dl><div className="form-actions"><button type="button" onClick={() => setSelected(null)}>Cerrar</button></div></section></div>}
  </section>
}
