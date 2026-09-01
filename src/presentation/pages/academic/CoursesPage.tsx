import { useCallback, useEffect, useState, type FormEvent } from 'react'

import type { Course, CourseInput } from '../../../domain/academic/course'
import {
  createCourse, deleteCourse, getCourse, listCourses, setCourseStatus, updateCourse,
} from '../../../infrastructure/academic/courseClient'
import { HttpError } from '../../../infrastructure/http/httpError'
import { AcademicFilters } from '../../components/academic/AcademicFilters'
import { Pagination } from '../../components/academic/Pagination'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'

const LIMIT = 20
const emptyInput: CourseInput = { code: '', name: '' }
const message = (error: unknown, conflict: string) => error instanceof HttpError && error.status === 409
  ? conflict : error instanceof Error ? error.message : 'No fue posible completar la operación.'

export function CoursesPage() {
  const [items, setItems] = useState<Course[]>([])
  const [search, setSearch] = useState('')
  const [active, setActive] = useState('')
  const [offset, setOffset] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [mode, setMode] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<Course | null>(null)
  const [form, setForm] = useState<CourseInput>(emptyInput)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const debouncedSearch = useDebouncedValue(search, 350)

  const loadItems = useCallback(async () => {
    try { setItems(await listCourses({ active, search: debouncedSearch, limit: LIMIT, offset })) }
    catch (requestError) { setError(message(requestError, 'No fue posible cargar los cursos.')) }
    finally { setIsLoading(false) }
  }, [active, debouncedSearch, offset])

  useEffect(() => {
    let current = true
    void listCourses({ active, search: debouncedSearch, limit: LIMIT, offset })
      .then((result) => { if (current) setItems(result) })
      .catch((requestError: unknown) => { if (current) setError(message(requestError, 'No fue posible cargar los cursos.')) })
      .finally(() => { if (current) setIsLoading(false) })
    return () => { current = false }
  }, [active, debouncedSearch, offset])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setIsSubmitting(true); setError(null)
    const input = { code: form.code.trim().toUpperCase(), name: form.name.trim() }
    try {
      if (mode === 'edit' && selected) { await updateCourse(selected.id, input); setNotice('Curso actualizado.') }
      else { await createCourse(input); setNotice('Curso creado.') }
      setMode(null); setSelected(null); await loadItems()
    } catch (requestError) { setError(message(requestError, 'El curso entra en conflicto con datos existentes.')) }
    finally { setIsSubmitting(false) }
  }

  const view = async (id: string) => {
    setError(null)
    try { setSelected(await getCourse(id)) }
    catch (requestError) { setError(message(requestError, 'No fue posible consultar el curso.')) }
  }
  const toggle = async (item: Course) => {
    setError(null)
    try { await setCourseStatus(item.id, !item.active); setNotice(item.active ? 'Curso inactivado.' : 'Curso activado.'); await loadItems() }
    catch (requestError) { setError(message(requestError, 'No fue posible cambiar el estado.')) }
  }
  const remove = async (item: Course) => {
    if (!window.confirm(`¿Eliminar físicamente el curso ${item.code}? Se recomienda inactivarlo.`)) return
    setError(null)
    try { await deleteCourse(item.id); setNotice('Curso eliminado.'); await loadItems() }
    catch (requestError) { setError(message(requestError, 'No se puede eliminar porque tiene grupos u otros registros asociados.')) }
  }
  const filter = (setter: (value: string) => void, value: string) => { setter(value); setOffset(0); setIsLoading(true) }

  return <section className="resource-page" aria-labelledby="courses-title">
    <div className="resource-heading"><div><p className="eyebrow">Configuración académica</p><h1 id="courses-title">Cursos</h1></div><button type="button" className="primary-button" onClick={() => { setSelected(null); setForm(emptyInput); setMode('create') }}>Crear curso</button></div>
    <AcademicFilters search={search} active={active} onSearchChange={(value) => filter(setSearch, value)} onActiveChange={(value) => filter(setActive, value)} />
    {error && <p className="alert error" role="alert">{error}</p>}{notice && <p className="alert success" role="status">{notice}</p>}
    <div className="table-container"><table><thead><tr><th>Código</th><th>Nombre</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>
      {!isLoading && !items.length && <tr><td colSpan={4} className="table-empty">No hay resultados.</td></tr>}
      {items.map((item) => <tr key={item.id}><td><code>{item.code}</code></td><td>{item.name}</td><td><span className={`status-badge ${item.active ? 'active' : 'inactive'}`}>{item.active ? 'Activo' : 'Inactivo'}</span></td><td className="table-actions"><button type="button" onClick={() => void view(item.id)}>Consultar</button><button type="button" onClick={() => { setSelected(item); setForm({ code: item.code, name: item.name }); setMode('edit') }}>Editar</button><button type="button" onClick={() => void toggle(item)}>{item.active ? 'Inactivar' : 'Activar'}</button><button type="button" className="danger-action" onClick={() => void remove(item)}>Eliminar</button></td></tr>)}
    </tbody></table>{isLoading && <p className="table-loading">Cargando cursos…</p>}</div>
    <Pagination offset={offset} limit={LIMIT} itemCount={items.length} disabled={isLoading} onOffsetChange={(value) => { setIsLoading(true); setOffset(value) }} />
    {mode && <div className="modal-backdrop" role="presentation"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="course-form-title"><h2 id="course-form-title">{mode === 'create' ? 'Crear curso' : 'Editar curso'}</h2><form className="resource-form" onSubmit={submit}><label>Código<input required maxLength={100} pattern="[A-Za-z0-9_-]+" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /></label><label>Nombre<input required maxLength={255} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><div className="form-actions"><button type="button" onClick={() => setMode(null)}>Cancelar</button><button type="submit" className="primary-button" disabled={isSubmitting}>{isSubmitting ? 'Guardando…' : 'Guardar'}</button></div></form></section></div>}
    {selected && !mode && <div className="modal-backdrop" role="presentation"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="course-detail"><h2 id="course-detail">Detalle del curso</h2><dl className="detail-list"><dt>ID</dt><dd><code>{selected.id}</code></dd><dt>Código</dt><dd>{selected.code}</dd><dt>Nombre</dt><dd>{selected.name}</dd><dt>Estado</dt><dd>{selected.active ? 'Activo' : 'Inactivo'}</dd></dl><div className="form-actions"><button type="button" onClick={() => setSelected(null)}>Cerrar</button></div></section></div>}
  </section>
}
