/**
 * Disposition des pages de données (T1.4) : panneau de filtres à gauche,
 * zone de contenu à droite. Empilé en colonne sous le point de rupture lg.
 */
export default function DataPageLayout({ filters, children }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside aria-label="Filtres" className="lg:sticky lg:top-20 lg:self-start">
        {filters}
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
