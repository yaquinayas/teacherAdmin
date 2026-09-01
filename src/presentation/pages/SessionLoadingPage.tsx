export function SessionLoadingPage() {
  return (
    <main className="status-page" aria-live="polite">
      <section className="status-card">
        <p className="eyebrow">Verificando sesión</p>
        <h1>Validando identidad</h1>
        <p className="page-description">Consultando el usuario autenticado.</p>
      </section>
    </main>
  )
}
