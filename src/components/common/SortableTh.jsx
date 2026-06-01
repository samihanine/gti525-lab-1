import { Th } from "../ui/Table.jsx";

/** En-tête de colonne triable, avec attribut aria-sort pour l'accessibilité. */
export default function SortableTh({ label, sortKey, activeKey, dir, onSort, className }) {
  const active = activeKey === sortKey;
  const ariaSort = active ? (dir === "asc" ? "ascending" : "descending") : "none";
  const indicator = active ? (dir === "asc" ? "▲" : "▼") : "↕";

  return (
    <Th aria-sort={ariaSort} className={className}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="inline-flex items-center gap-1 font-semibold uppercase tracking-wide text-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {label}
        <span aria-hidden="true" className={active ? "text-primary" : "text-muted/60"}>
          {indicator}
        </span>
      </button>
    </Th>
  );
}
