interface NotFoundPageProps {
  onNavigateHome: () => void
}

export function NotFoundPage({ onNavigateHome }: NotFoundPageProps) {
  return (
    <section className="page" aria-labelledby="page-title">
      <p className="eyebrow">Error 404</p>
      <h1 id="page-title">Página no encontrada</h1>
      <p className="page-description">La ruta solicitada no pertenece al panel administrativo.</p>
      <button type="button" className="primary-button" onClick={onNavigateHome}>
        Ir a configuración académica
      </button>
    </section>
  )
}
