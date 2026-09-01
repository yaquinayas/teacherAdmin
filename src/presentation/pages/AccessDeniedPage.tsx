interface AccessDeniedPageProps {
  email?: string
  onLogout: () => void
}

export function AccessDeniedPage({ email, onLogout }: AccessDeniedPageProps) {
  return (
    <main className="status-page">
      <section className="status-card" aria-labelledby="access-denied-title">
        <p className="eyebrow">Acceso denegado</p>
        <h1 id="access-denied-title">Permiso administrativo requerido</h1>
        <p className="page-description">
          La cuenta {email ?? 'autenticada'} no tiene un UUID administrativo configurado para este panel.
        </p>
        <button type="button" className="primary-button" onClick={onLogout}>
          Cerrar sesión
        </button>
      </section>
    </main>
  )
}
