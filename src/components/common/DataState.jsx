/**
 * Affiche l'état de chargement / erreur / vide d'un jeu de données.
 * `aria-live` annonce les changements aux lecteurs d'écran.
 */
export default function DataState({ loading, error, isEmpty, label = "données", children }) {
  if (loading) {
    return (
      <p role="status" aria-live="polite" className="rounded-lg border border-border bg-surface p-6 text-muted">
        Chargement des {label}…
      </p>
    );
  }
  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-warning-bg bg-warning-bg p-6 text-warning-fg">
        Impossible de charger les {label} : {error.message}
      </p>
    );
  }
  if (isEmpty) {
    return (
      <p className="rounded-lg border border-border bg-surface p-6 text-muted">
        Aucun résultat à afficher.
      </p>
    );
  }
  return children;
}
