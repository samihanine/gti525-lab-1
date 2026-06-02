import Button from "../ui/Button.jsx";

/** Pagination simple précédent / suivant (T2.5 : 20 éléments par page). */
export default function Pagination({ page, pageCount, onPage }) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
      >
        ← Précédent
      </Button>
      <span className="text-sm text-muted" aria-live="polite">
        Page {page} sur {pageCount}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPage(page + 1)}
        disabled={page >= pageCount}
      >
        Suivant →
      </Button>
    </nav>
  );
}
