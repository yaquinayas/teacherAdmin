interface PaginationProps {
  offset: number
  limit: number
  itemCount: number
  disabled?: boolean
  onOffsetChange: (offset: number) => void
}

export function Pagination({
  offset,
  limit,
  itemCount,
  disabled = false,
  onOffsetChange,
}: PaginationProps) {
  return (
    <div className="pagination">
      <span>Registros {itemCount ? offset + 1 : 0}–{offset + itemCount}</span>
      <div>
        <button
          type="button"
          disabled={disabled || offset === 0}
          onClick={() => onOffsetChange(Math.max(0, offset - limit))}
        >
          Anterior
        </button>
        <button
          type="button"
          disabled={disabled || itemCount < limit}
          onClick={() => onOffsetChange(offset + limit)}
        >
          Siguiente
        </button>
      </div>
    </div>
  )
}
