export function DateTimeValue({ value }: { value?: string | null }) {
  if (!value) return <span>Abierta / sin dato</span>
  const date = new Date(value)
  return <time dateTime={value} title={value}>{Number.isNaN(date.getTime()) ? value : date.toLocaleString()}</time>
}
