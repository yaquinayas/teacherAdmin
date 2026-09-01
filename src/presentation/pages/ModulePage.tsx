interface ModulePageProps {
  title: string
  description: string
}

export function ModulePage({ title, description }: ModulePageProps) {
  return (
    <section className="page" aria-labelledby="page-title">
      <p className="eyebrow">Módulo administrativo</p>
      <h1 id="page-title">{title}</h1>
      <p className="page-description">{description}</p>
      <div className="empty-state">
        <h2>Configuración pendiente</h2>
        <p>Las funciones de este módulo se habilitarán en su sprint correspondiente.</p>
      </div>
    </section>
  )
}
