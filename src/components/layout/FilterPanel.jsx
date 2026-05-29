/** Panneau de filtres latéral (carte avec titre). */
export default function FilterPanel({ title = "Filtres", children }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">{title}</h2>
      <div className="mt-4 flex flex-col gap-5">{children}</div>
    </div>
  );
}
