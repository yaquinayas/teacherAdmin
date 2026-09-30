import { useCallback, useEffect, useState, type FormEvent } from 'react'

import type { AcademicPeriod } from '../../../domain/academic/academicPeriod'
import type { Course } from '../../../domain/academic/course'
import type { AcademicGroup } from '../../../domain/academic/group'
import type { Teacher } from '../../../domain/academic/teacher'
import type { TeachingContext, TeachingContextInput } from '../../../domain/academic/teachingContext'
import { getAcademicPeriod, listAcademicPeriods } from '../../../infrastructure/academic/academicPeriodClient'
import { getCourse, listCourses } from '../../../infrastructure/academic/courseClient'
import { getGroup, listGroups } from '../../../infrastructure/academic/groupClient'
import { listTeachers } from '../../../infrastructure/academic/teacherClient'
import {
  createTeachingContext, deleteTeachingContext, getTeachingContext,
  listTeachingContexts, setTeachingContextStatus,
} from '../../../infrastructure/academic/teachingContextClient'
import { HttpError } from '../../../infrastructure/http/httpError'
import { Pagination } from '../../components/academic/Pagination'

const LIMIT = 20
const emptyInput: TeachingContextInput = { teacher_id: '', academic_period_id: '', group_id: '' }
const message = (error: unknown, conflict: string) => error instanceof HttpError && error.status === 409
  ? conflict : error instanceof Error ? error.message : 'No fue posible completar la operación.'

interface ContextReferenceLabels {
  periodCode: string
  groupName: string
  courseName: string
}

export function TeachingContextsPage() {
  const [items, setItems] = useState<TeachingContext[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [periods, setPeriods] = useState<AcademicPeriod[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [formCourses, setFormCourses] = useState<Course[]>([])
  const [formPeriods, setFormPeriods] = useState<AcademicPeriod[]>([])
  const [filterGroups, setFilterGroups] = useState<AcademicGroup[]>([])
  const [teacherId, setTeacherId] = useState('')
  const [periodId, setPeriodId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [groupId, setGroupId] = useState('')
  const [active, setActive] = useState('')
  const [offset, setOffset] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [selected, setSelected] = useState<TeachingContext | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState<TeachingContextInput>(emptyInput)
  const [formCourseId, setFormCourseId] = useState('')
  const [formGroups, setFormGroups] = useState<AcademicGroup[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [referenceLabels, setReferenceLabels] = useState<Record<string, ContextReferenceLabels>>({})

  const resolveReferenceLabels = async (contexts: TeachingContext[]) => {
    const entries = await Promise.all(contexts.map(async (context) => {
      const [period, group] = await Promise.all([
        periods.find((item) => item.id === context.academic_period_id)
          ?? getAcademicPeriod(context.academic_period_id),
        getGroup(context.group_id),
      ])
      const course = courses.find((item) => item.id === group.course_id)
        ?? await getCourse(group.course_id)

      return [context.id, {
        periodCode: period.code,
        groupName: group.name,
        courseName: course.name,
      }] as const
    }))

    setReferenceLabels(Object.fromEntries(entries))
  }

  const filters = { teacherId, academicPeriodId: periodId, courseId, groupId, active, limit: LIMIT, offset }
  const loadItems = useCallback(async () => {
    try {
      const contexts = await listTeachingContexts(filters)
      setItems(contexts)
      await resolveReferenceLabels(contexts)
    }
    catch (requestError) { setError(message(requestError, 'No fue posible cargar los contextos.')) }
    finally { setIsLoading(false) }
  // Los valores del filtro se enumeran para evitar recrear la carga por la identidad del objeto.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, courseId, groupId, offset, periodId, teacherId])

  useEffect(() => {
    void Promise.all([
      listCourses({ active: '', search: '', limit: 100, offset: 0 }),
      listAcademicPeriods({ active: '', search: '', limit: 100, offset: 0 }),
      listTeachers(),
    ]).then(([courseItems, periodItems, teacherItems]) => { setCourses(courseItems); setPeriods(periodItems); setTeachers(teacherItems) })
      .catch(() => setError('No fue posible cargar docentes y referencias académicas para los filtros.'))
  }, [])
  useEffect(() => {
    let current = true
    void listTeachingContexts(filters)
      .then(async (result) => {
        if (current) {
          setItems(result)
          await resolveReferenceLabels(result)
        }
      })
      .catch((requestError: unknown) => { if (current) setError(message(requestError, 'No fue posible cargar los contextos.')) })
      .finally(() => { if (current) setIsLoading(false) })
    return () => { current = false }
  // Los valores del filtro se enumeran para evitar una petición por cada render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, courseId, groupId, offset, periodId, teacherId])

  const changeFilter = (setter: (value: string) => void, value: string) => { setter(value); setOffset(0); setIsLoading(true); setError(null) }
  const changeCourseFilter = async (value: string) => {
    changeFilter(setCourseId, value); setGroupId(''); setFilterGroups([])
    if (!value) return
    try { setFilterGroups(await listGroups(value, { active: '', search: '', limit: 100, offset: 0 })) }
    catch (requestError) { setError(message(requestError, 'No fue posible cargar los grupos del curso.')) }
  }
  const openCreate = async () => {
    setError(null)
    try {
      const [activeCourses, activePeriods] = await Promise.all([
        listCourses({ active: 'true', search: '', limit: 100, offset: 0 }),
        listAcademicPeriods({ active: 'true', search: '', limit: 100, offset: 0 }),
      ])
      setFormCourses(activeCourses); setFormPeriods(activePeriods); setForm(emptyInput); setFormCourseId(''); setFormGroups([]); setShowCreate(true)
    } catch (requestError) { setError(message(requestError, 'No fue posible cargar las referencias activas.')) }
  }
  const changeFormCourse = async (value: string) => {
    setFormCourseId(value); setForm({ ...form, group_id: '' }); setFormGroups([])
    if (!value) return
    try { setFormGroups(await listGroups(value, { active: 'true', search: '', limit: 100, offset: 0 })) }
    catch (requestError) { setError(message(requestError, 'No fue posible cargar los grupos activos.')) }
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(null)
    if (!formPeriods.some((period) => period.id === form.academic_period_id && period.active)) { setError('Seleccione un periodo activo y existente.'); return }
    if (!formGroups.some((group) => group.id === form.group_id && group.active)) { setError('Seleccione un grupo activo y existente.'); return }
    setIsSubmitting(true)
    try { await createTeachingContext({ ...form, teacher_id: form.teacher_id.trim() }); setNotice('Contexto de enseñanza creado.'); setShowCreate(false); await loadItems() }
    catch (requestError) { setError(message(requestError, 'La asignación entra en conflicto con un contexto existente.')) }
    finally { setIsSubmitting(false) }
  }
  const view = async (id: string) => {
    setError(null)
    try {
      const context = await getTeachingContext(id)
      setSelected(context)
      if (!referenceLabels[id]) await resolveReferenceLabels([context])
    } catch (requestError) { setError(message(requestError, 'No fue posible consultar el contexto.')) }
  }
  const toggle = async (item: TeachingContext) => {
    setError(null)
    try {
      if (!item.active) {
        const [activePeriods, group] = await Promise.all([
          listAcademicPeriods({ active: 'true', search: '', limit: 100, offset: 0 }), getGroup(item.group_id),
        ])
        if (!activePeriods.some((period) => period.id === item.academic_period_id) || !group.active) { setError('No se puede reactivar: el periodo o el grupo asociado no está activo.'); return }
      }
      await setTeachingContextStatus(item.id, !item.active)
      setNotice(item.active ? 'Contexto inactivado. Ya no estará disponible para selección en la app docente.' : 'Contexto activado.')
      await loadItems()
    } catch (requestError) { setError(message(requestError, 'No fue posible cambiar el estado del contexto.')) }
  }
  const remove = async (item: TeachingContext) => {
    if (!window.confirm('¿Eliminar este contexto? Si la asignación es incorrecta, también puede inactivarla y crear una nueva.')) return
    setError(null)
    try { await deleteTeachingContext(item.id); setNotice('Contexto eliminado.'); await loadItems() }
    catch (requestError) { setError(message(requestError, 'No se puede eliminar porque tiene sesiones asociadas. Inactívelo para conservar el historial.')) }
  }

  return <section className="resource-page" aria-labelledby="contexts-title">
    <div className="resource-heading"><div><p className="eyebrow">Configuración académica</p><h1 id="contexts-title">Contextos de enseñanza</h1></div><button type="button" className="primary-button" onClick={() => void openCreate()}>Crear contexto</button></div>
    <p className="context-warning">Al inactivar un contexto deja de estar disponible para selección en la app docente. Para corregir una asignación, inactívela y cree una nueva; sus identificadores no son editables.</p>
    <div className="filters context-filters"><label>Docente<select value={teacherId} onChange={(event) => changeFilter(setTeacherId, event.target.value)}><option value="">Todos</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.email}</option>)}</select></label><label>Periodo<select value={periodId} onChange={(event) => changeFilter(setPeriodId, event.target.value)}><option value="">Todos</option>{periods.map((period) => <option key={period.id} value={period.id}>{period.code} — {period.label}</option>)}</select></label><label>Curso<select value={courseId} onChange={(event) => void changeCourseFilter(event.target.value)}><option value="">Todos</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.code} — {course.name}</option>)}</select></label><label>Grupo<select value={groupId} disabled={!courseId} onChange={(event) => changeFilter(setGroupId, event.target.value)}><option value="">Todos</option>{filterGroups.map((group) => <option key={group.id} value={group.id}>{group.code} — {group.name}</option>)}</select></label><label>Estado<select value={active} onChange={(event) => changeFilter(setActive, event.target.value)}><option value="">Todos</option><option value="true">Activos</option><option value="false">Inactivos</option></select></label></div>
    {error && <p className="alert error" role="alert">{error}</p>}{notice && <p className="alert success" role="status">{notice}</p>}
    <div className="table-container"><table><thead><tr><th>Docente</th><th>Periodo</th><th>Curso</th><th>Grupo</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{!isLoading && !items.length && <tr><td colSpan={6} className="table-empty">No hay resultados.</td></tr>}{items.map((item) => <tr key={item.id}><td>{item.teacher_email ? <>{item.teacher_email}<br /><code>{item.teacher_id}</code></> : <code>{item.teacher_id}</code>}</td><td>{referenceLabels[item.id]?.periodCode ?? 'Cargando…'}</td><td>{referenceLabels[item.id]?.courseName ?? 'Cargando…'}</td><td>{referenceLabels[item.id]?.groupName ?? 'Cargando…'}</td><td><span className={`status-badge ${item.active ? 'active' : 'inactive'}`}>{item.active ? 'Activo' : 'Inactivo'}</span></td><td className="table-actions"><button type="button" onClick={() => void view(item.id)}>Consultar</button><button type="button" onClick={() => void toggle(item)}>{item.active ? 'Inactivar' : 'Activar'}</button><button type="button" className="danger-action" onClick={() => void remove(item)}>Eliminar</button></td></tr>)}</tbody></table>{isLoading && <p className="table-loading">Cargando contextos…</p>}</div>
    <Pagination offset={offset} limit={LIMIT} itemCount={items.length} disabled={isLoading} onOffsetChange={(value) => { setIsLoading(true); setOffset(value) }} />
    {showCreate && <div className="modal-backdrop" role="presentation"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="context-form-title"><h2 id="context-form-title">Crear contexto de enseñanza</h2><p className="form-note">Seleccione un docente sincronizado con el servicio de actividades.</p><form className="resource-form" onSubmit={submit}><label>Docente<select required value={form.teacher_id} onChange={(event) => setForm({ ...form, teacher_id: event.target.value })}><option value="">Seleccione un docente</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.email}</option>)}</select></label><label>Periodo activo<select required value={form.academic_period_id} onChange={(event) => setForm({ ...form, academic_period_id: event.target.value })}><option value="">Seleccione un periodo</option>{formPeriods.map((period) => <option key={period.id} value={period.id}>{period.code} — {period.label}</option>)}</select></label><label>Curso activo<select required value={formCourseId} onChange={(event) => void changeFormCourse(event.target.value)}><option value="">Seleccione un curso</option>{formCourses.map((course) => <option key={course.id} value={course.id}>{course.code} — {course.name}</option>)}</select></label><label>Grupo activo<select required disabled={!formCourseId} value={form.group_id} onChange={(event) => setForm({ ...form, group_id: event.target.value })}><option value="">Seleccione un grupo</option>{formGroups.map((group) => <option key={group.id} value={group.id}>{group.code} — {group.name}</option>)}</select></label><div className="form-actions"><button type="button" onClick={() => setShowCreate(false)}>Cancelar</button><button type="submit" className="primary-button" disabled={isSubmitting}>{isSubmitting ? 'Guardando…' : 'Crear contexto'}</button></div></form></section></div>}
    {selected && <div className="modal-backdrop" role="presentation"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="context-detail"><h2 id="context-detail">Detalle del contexto</h2><dl className="detail-list"><dt>ID</dt><dd><code>{selected.id}</code></dd><dt>Email del docente</dt><dd>{selected.teacher_email ?? '—'}</dd><dt>ID del docente</dt><dd><code>{selected.teacher_id}</code></dd><dt>Periodo</dt><dd>{referenceLabels[selected.id]?.periodCode ?? 'Cargando…'} <code>{selected.academic_period_id}</code></dd><dt>Curso</dt><dd>{referenceLabels[selected.id]?.courseName ?? 'Cargando…'}</dd><dt>Grupo</dt><dd>{referenceLabels[selected.id]?.groupName ?? 'Cargando…'} <code>{selected.group_id}</code></dd><dt>Estado</dt><dd>{selected.active ? 'Activo' : 'Inactivo'}</dd></dl><p className="form-note">Los identificadores de esta asignación no se pueden editar.</p><div className="form-actions"><button type="button" onClick={() => setSelected(null)}>Cerrar</button></div></section></div>}
  </section>
}
