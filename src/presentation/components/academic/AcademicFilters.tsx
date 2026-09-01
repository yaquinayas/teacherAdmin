interface AcademicFiltersProps {
  search: string
  active: string
  onSearchChange: (value: string) => void
  onActiveChange: (value: string) => void
}

export function AcademicFilters({
  search,
  active,
  onSearchChange,
  onActiveChange,
}: AcademicFiltersProps) {
  return (
    <div className="filters" aria-label="Filtros del listado">
      <label>
        Buscar
        <input
          type="search"
          placeholder="Código o nombre"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>
      <label>
        Estado
        <select value={active} onChange={(event) => onActiveChange(event.target.value)}>
          <option value="">Todos</option>
          <option value="true">Activos</option>
          <option value="false">Inactivos</option>
        </select>
      </label>
    </div>
  )
}
