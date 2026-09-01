import { useCallback, useEffect, useState, type FormEvent } from 'react'

import type { AcademicPeriod, AcademicPeriodInput } from '../../../domain/academic/academicPeriod'
import type { AcademicPeriodType } from '../../../domain/academic/academicPeriodType'
import {
  createAcademicPeriod,
  deleteAcademicPeriod,
  getAcademicPeriod,
  listAcademicPeriods,
  setAcademicPeriodStatus,
  updateAcademicPeriod,
} from '../../../infrastructure/academic/academicPeriodClient'
import { listAcademicPeriodTypes } from '../../../infrastructure/academic/academicPeriodTypeClient'
import { HttpError } from '../../../infrastructure/http/httpError'
import { AcademicFilters } from '../../components/academic/AcademicFilters'
import { Pagination } from '../../components/academic/Pagination'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'

const LIMIT = 20
const emptyInput: AcademicPeriodInput = {
  code: '', label: '', academic_period_type_id: '', start_date: '', end_date: '',
}

function errorMessage(error: unknown, conflictMessage: string) {
  if (error instanceof HttpError && error.status === 409) return conflictMessage
  return error instanceof Error ? error.message : 'No fue posible completar la operación.'
}

export function AcademicPeriodsPage() {
  const [items, setItems] = useState<AcademicPeriod[]>([])
  const [activeTypes, setActiveTypes] = useState<AcademicPeriodType[]>([])
  const [search, setSearch] = useState('')
  const [active, setActive] = useState('')
  const [offset, setOffset] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<AcademicPeriod | null>(null)
  const [form, setForm] = useState<AcademicPeriodInput>(emptyInput)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const debouncedSearch = useDebouncedValue(search, 350)

  const loadItems = useCallback(async () => {
    try {
      setItems(await listAcademicPeriods({ active, search: debouncedSearch, limit: LIMIT, offset }))
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible cargar los periodos.'))
    } finally {
      setIsLoading(false)
    }
  }, [active, debouncedSearch, offset])

  const loadActiveTypes = useCallback(async () => {
    const types = await listAcademicPeriodTypes({ active: 'true', search: '', limit: 100, offset: 0 })
    setActiveTypes(types)
    return types
  }, [])

  useEffect(() => {
    let isCurrent = true
    void listAcademicPeriods({ active, search: debouncedSearch, limit: LIMIT, offset })
      .then((result) => { if (isCurrent) setItems(result) })
      .catch((requestError: unknown) => {
        if (isCurrent) setError(errorMessage(requestError, 'No fue posible cargar los periodos.'))
      })
      .finally(() => { if (isCurrent) setIsLoading(false) })
    return () => { isCurrent = false }
  }, [active, debouncedSearch, offset])
  useEffect(() => {
    void listAcademicPeriodTypes({ active: 'true', search: '', limit: 100, offset: 0 })
      .then(setActiveTypes)
      .catch(() => setActiveTypes([]))
  }, [])

  const openCreate = async () => {
    setError(null)
    try {
      const types = await loadActiveTypes()
      if (!types.length) {
        setError('Debe existir al menos un tipo de periodo activo antes de crear un periodo.')
        return
      }
      setSelected(null)
      setForm({ ...emptyInput, academic_period_type_id: types[0].id })
      setFormMode('create')
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible cargar los tipos activos.'))
    }
  }

  const openEdit = async (item: AcademicPeriod) => {
    setError(null)
    try {
      const types = await loadActiveTypes()
      setSelected(item)
      setForm({
        code: item.code,
        label: item.label,
        academic_period_type_id: types.some((type) => type.id === item.academic_period_type_id)
          ? item.academic_period_type_id
          : '',
        start_date: item.start_date,
        end_date: item.end_date,
      })
      setFormMode('edit')
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible cargar los tipos activos.'))
    }
  }

  const viewDetail = async (id: string) => {
    setError(null)
    try {
      setSelected(await getAcademicPeriod(id))
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible consultar el periodo.'))
    }
  }

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    if (form.start_date > form.end_date) {
      setError('La fecha inicial debe ser anterior o igual a la fecha final.')
      return
    }
    if (!activeTypes.some((type) => type.id === form.academic_period_type_id && type.active)) {
      setError('Seleccione un tipo de periodo activo y existente.')
      return
    }

    setIsSubmitting(true)
    const input = { ...form, code: form.code.trim().toUpperCase(), label: form.label.trim() }
    try {
      if (formMode === 'edit' && selected) {
        await updateAcademicPeriod(selected.id, input)
        setNotice('Periodo académico actualizado.')
      } else {
        await createAcademicPeriod(input)
        setNotice('Periodo académico creado.')
      }
      setFormMode(null)
      setSelected(null)
      await loadItems()
    } catch (requestError) {
      setError(errorMessage(requestError, 'El periodo entra en conflicto con datos existentes.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleStatus = async (item: AcademicPeriod) => {
    setError(null)
    try {
      if (!item.active) {
        const types = await loadActiveTypes()
        if (!types.some((type) => type.id === item.academic_period_type_id)) {
          setError('No se puede reactivar: el tipo de periodo asociado no está activo o no existe.')
          return
        }
      }
      await setAcademicPeriodStatus(item.id, !item.active)
      setNotice(item.active ? 'Periodo académico inactivado.' : 'Periodo académico activado.')
      await loadItems()
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible cambiar el estado del periodo.'))
    }
  }

  const remove = async (item: AcademicPeriod) => {
    if (!window.confirm(`¿Eliminar físicamente el periodo ${item.code}? Se recomienda inactivarlo.`)) return
    setError(null)
    try {
      await deleteAcademicPeriod(item.id)
      setNotice('Periodo académico eliminado.')
      await loadItems()
    } catch (requestError) {
      setError(errorMessage(
        requestError,
        'No se puede eliminar porque tiene contextos, disponibilidades o sesiones relacionadas. Inactívalo para conservar el historial.',
      ))
    }
  }

  const changeSearch = (value: string) => { setSearch(value); setOffset(0); setIsLoading(true) }
  const changeActive = (value: string) => { setActive(value); setOffset(0); setIsLoading(true) }
  const typeLabel = (id: string) => activeTypes.find((type) => type.id === id)?.name ?? id

  return (
    <section className="resource-page" aria-labelledby="periods-title">
      <div className="resource-heading">
        <div><p className="eyebrow">Configuración académica</p><h1 id="periods-title">Periodos académicos</h1></div>
        <button type="button" className="primary-button" onClick={() => void openCreate()}>Crear periodo</button>
      </div>

      <AcademicFilters search={search} active={active} onSearchChange={changeSearch} onActiveChange={changeActive} />
      {error && <p className="alert error" role="alert">{error}</p>}
      {notice && <p className="alert success" role="status">{notice}</p>}

      <div className="table-container">
        <table>
          <thead><tr><th>Código</th><th>Periodo</th><th>Tipo</th><th>Fechas</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {!isLoading && items.length === 0 && <tr><td colSpan={6} className="table-empty">No hay resultados.</td></tr>}
            {items.map((item) => (
              <tr key={item.id}>
                <td><code>{item.code}</code></td><td>{item.label}</td><td>{typeLabel(item.academic_period_type_id)}</td>
                <td>{item.start_date} – {item.end_date}</td>
                <td><span className={`status-badge ${item.active ? 'active' : 'inactive'}`}>{item.active ? 'Activo' : 'Inactivo'}</span></td>
                <td className="table-actions">
                  <button type="button" onClick={() => void viewDetail(item.id)}>Consultar</button>
                  <button type="button" onClick={() => void openEdit(item)}>Editar</button>
                  <button type="button" onClick={() => void toggleStatus(item)}>{item.active ? 'Inactivar' : 'Activar'}</button>
                  <button type="button" className="danger-action" onClick={() => void remove(item)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {isLoading && <p className="table-loading">Cargando periodos académicos…</p>}
      </div>
      <Pagination offset={offset} limit={LIMIT} itemCount={items.length} disabled={isLoading} onOffsetChange={(nextOffset) => { setIsLoading(true); setOffset(nextOffset) }} />

      {formMode && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="period-form-title">
            <h2 id="period-form-title">{formMode === 'create' ? 'Crear periodo académico' : 'Editar periodo académico'}</h2>
            <form className="resource-form" onSubmit={submitForm}>
              <label>Código<input required maxLength={100} pattern="[A-Za-z0-9_-]+" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /></label>
              <label>Nombre del periodo<input required maxLength={255} value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} /></label>
              <label>Tipo de periodo<select required value={form.academic_period_type_id} onChange={(event) => setForm({ ...form, academic_period_type_id: event.target.value })}><option value="">Seleccione un tipo activo</option>{activeTypes.map((type) => <option key={type.id} value={type.id}>{type.code} — {type.name}</option>)}</select></label>
              <div className="form-grid"><label>Fecha inicial<input required type="date" value={form.start_date} onChange={(event) => setForm({ ...form, start_date: event.target.value })} /></label><label>Fecha final<input required type="date" min={form.start_date} value={form.end_date} onChange={(event) => setForm({ ...form, end_date: event.target.value })} /></label></div>
              <div className="form-actions"><button type="button" onClick={() => setFormMode(null)}>Cancelar</button><button type="submit" className="primary-button" disabled={isSubmitting}>{isSubmitting ? 'Guardando…' : 'Guardar'}</button></div>
            </form>
          </section>
        </div>
      )}

      {selected && !formMode && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="period-detail-title">
            <h2 id="period-detail-title">Detalle del periodo académico</h2>
            <dl className="detail-list"><dt>ID</dt><dd><code>{selected.id}</code></dd><dt>Código</dt><dd>{selected.code}</dd><dt>Nombre</dt><dd>{selected.label}</dd><dt>Tipo</dt><dd>{typeLabel(selected.academic_period_type_id)}</dd><dt>Fechas</dt><dd>{selected.start_date} – {selected.end_date}</dd><dt>Estado</dt><dd>{selected.active ? 'Activo' : 'Inactivo'}</dd></dl>
            <div className="form-actions"><button type="button" onClick={() => setSelected(null)}>Cerrar</button></div>
          </section>
        </div>
      )}
    </section>
  )
}
