import { useCallback, useEffect, useState, type FormEvent } from 'react'

import type {
  AcademicPeriodType,
  AcademicPeriodTypeInput,
} from '../../../domain/academic/academicPeriodType'
import {
  createAcademicPeriodType,
  deleteAcademicPeriodType,
  getAcademicPeriodType,
  listAcademicPeriodTypes,
  setAcademicPeriodTypeStatus,
  updateAcademicPeriodType,
} from '../../../infrastructure/academic/academicPeriodTypeClient'
import { HttpError } from '../../../infrastructure/http/httpError'
import { AcademicFilters } from '../../components/academic/AcademicFilters'
import { Pagination } from '../../components/academic/Pagination'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'

const LIMIT = 20
const emptyInput: AcademicPeriodTypeInput = { code: '', name: '' }

function errorMessage(error: unknown, conflictMessage: string) {
  if (error instanceof HttpError && error.status === 409) return conflictMessage
  return error instanceof Error ? error.message : 'No fue posible completar la operación.'
}

export function AcademicPeriodTypesPage() {
  const [items, setItems] = useState<AcademicPeriodType[]>([])
  const [search, setSearch] = useState('')
  const [active, setActive] = useState('')
  const [offset, setOffset] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<AcademicPeriodType | null>(null)
  const [form, setForm] = useState<AcademicPeriodTypeInput>(emptyInput)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const debouncedSearch = useDebouncedValue(search, 350)

  const loadItems = useCallback(async () => {
    try {
      setItems(await listAcademicPeriodTypes({
        active,
        search: debouncedSearch,
        limit: LIMIT,
        offset,
      }))
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible cargar los tipos de periodo.'))
    } finally {
      setIsLoading(false)
    }
  }, [active, debouncedSearch, offset])

  useEffect(() => {
    let isCurrent = true
    void listAcademicPeriodTypes({ active, search: debouncedSearch, limit: LIMIT, offset })
      .then((result) => { if (isCurrent) setItems(result) })
      .catch((requestError: unknown) => {
        if (isCurrent) setError(errorMessage(requestError, 'No fue posible cargar los tipos de periodo.'))
      })
      .finally(() => { if (isCurrent) setIsLoading(false) })
    return () => { isCurrent = false }
  }, [active, debouncedSearch, offset])

  const changeSearch = (value: string) => { setSearch(value); setOffset(0); setIsLoading(true) }
  const changeActive = (value: string) => { setActive(value); setOffset(0); setIsLoading(true) }

  const openCreate = () => {
    setSelected(null)
    setForm(emptyInput)
    setFormMode('create')
    setError(null)
  }

  const openEdit = (item: AcademicPeriodType) => {
    setSelected(item)
    setForm({ code: item.code, name: item.name })
    setFormMode('edit')
    setError(null)
  }

  const viewDetail = async (id: string) => {
    setError(null)
    try {
      setSelected(await getAcademicPeriodType(id))
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible consultar el tipo de periodo.'))
    }
  }

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    setError(null)
    const input = { code: form.code.trim().toUpperCase(), name: form.name.trim() }

    try {
      if (formMode === 'edit' && selected) {
        await updateAcademicPeriodType(selected.id, input)
        setNotice('Tipo de periodo actualizado.')
      } else {
        await createAcademicPeriodType(input)
        setNotice('Tipo de periodo creado.')
      }
      setFormMode(null)
      setSelected(null)
      await loadItems()
    } catch (requestError) {
      setError(errorMessage(requestError, 'Ya existe un tipo de periodo con esos datos.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleStatus = async (item: AcademicPeriodType) => {
    setError(null)
    try {
      await setAcademicPeriodTypeStatus(item.id, !item.active)
      setNotice(item.active ? 'Tipo de periodo inactivado.' : 'Tipo de periodo activado.')
      await loadItems()
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible cambiar el estado.'))
    }
  }

  const remove = async (item: AcademicPeriodType) => {
    if (!window.confirm(`¿Eliminar físicamente el tipo ${item.code}? Se recomienda inactivarlo.`)) return
    setError(null)
    try {
      await deleteAcademicPeriodType(item.id)
      setNotice('Tipo de periodo eliminado.')
      await loadItems()
    } catch (requestError) {
      setError(errorMessage(
        requestError,
        'No se puede eliminar porque tiene periodos asociados. Inactívalo para conservar el historial.',
      ))
    }
  }

  return (
    <section className="resource-page" aria-labelledby="period-types-title">
      <div className="resource-heading">
        <div>
          <p className="eyebrow">Configuración académica</p>
          <h1 id="period-types-title">Tipos de periodo</h1>
        </div>
        <button type="button" className="primary-button" onClick={openCreate}>Crear tipo</button>
      </div>

      <AcademicFilters
        search={search}
        active={active}
        onSearchChange={changeSearch}
        onActiveChange={changeActive}
      />

      {error && <p className="alert error" role="alert">{error}</p>}
      {notice && <p className="alert success" role="status">{notice}</p>}

      <div className="table-container">
        <table>
          <thead><tr><th>Código</th><th>Nombre</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {!isLoading && items.length === 0 && (
              <tr><td colSpan={4} className="table-empty">No hay resultados.</td></tr>
            )}
            {items.map((item) => (
              <tr key={item.id}>
                <td><code>{item.code}</code></td>
                <td>{item.name}</td>
                <td><span className={`status-badge ${item.active ? 'active' : 'inactive'}`}>{item.active ? 'Activo' : 'Inactivo'}</span></td>
                <td className="table-actions">
                  <button type="button" onClick={() => void viewDetail(item.id)}>Consultar</button>
                  <button type="button" onClick={() => openEdit(item)}>Editar</button>
                  <button type="button" onClick={() => void toggleStatus(item)}>{item.active ? 'Inactivar' : 'Activar'}</button>
                  <button type="button" className="danger-action" onClick={() => void remove(item)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {isLoading && <p className="table-loading">Cargando tipos de periodo…</p>}
      </div>

      <Pagination offset={offset} limit={LIMIT} itemCount={items.length} disabled={isLoading} onOffsetChange={(nextOffset) => { setIsLoading(true); setOffset(nextOffset) }} />

      {formMode && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="type-form-title">
            <h2 id="type-form-title">{formMode === 'create' ? 'Crear tipo de periodo' : 'Editar tipo de periodo'}</h2>
            <form className="resource-form" onSubmit={submitForm}>
              <label>Código<input required maxLength={100} pattern="[A-Za-z0-9_-]+" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /></label>
              <label>Nombre<input required maxLength={255} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
              <div className="form-actions">
                <button type="button" onClick={() => setFormMode(null)}>Cancelar</button>
                <button type="submit" className="primary-button" disabled={isSubmitting}>{isSubmitting ? 'Guardando…' : 'Guardar'}</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selected && !formMode && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="type-detail-title">
            <h2 id="type-detail-title">Detalle del tipo de periodo</h2>
            <dl className="detail-list"><dt>ID</dt><dd><code>{selected.id}</code></dd><dt>Código</dt><dd>{selected.code}</dd><dt>Nombre</dt><dd>{selected.name}</dd><dt>Estado</dt><dd>{selected.active ? 'Activo' : 'Inactivo'}</dd></dl>
            <div className="form-actions"><button type="button" onClick={() => setSelected(null)}>Cerrar</button></div>
          </section>
        </div>
      )}
    </section>
  )
}
