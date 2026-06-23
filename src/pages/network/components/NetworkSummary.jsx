import { CATEGORIE_IDS, CATEGORIES } from "../../../lib/categories.js";
import { formatNumber, formatKm } from "../../../lib/format.js";

/**
 * Panneau récapitulatif dynamique affiché sous la carte (T1.3) : nombre de
 * pistes visibles, longueur totale et détail par catégorie. `aria-live`
 * annonce les mises à jour dues aux filtres.
 */
export default function NetworkSummary({ stats }) {
  return (
    <section
      aria-label="Récapitulatif des pistes visibles"
      aria-live="polite"
      className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4"
    >
      <p className="flex flex-wrap items-baseline gap-x-8 gap-y-1 text-sm text-muted">
        <span>
          <strong className="text-xl font-bold text-primary">
            {formatNumber(stats.count)}
          </strong>{" "}
          piste{stats.count > 1 ? "s" : ""} visible{stats.count > 1 ? "s" : ""}
        </span>
        <span>
          <strong className="text-xl font-bold text-primary">
            {formatKm(stats.lengthM)}
          </strong>{" "}
          de longueur totale
        </span>
      </p>
      <ul className="flex flex-wrap gap-x-6 gap-y-1">
        {CATEGORIE_IDS.filter((id) => stats.parCategorie[id]).map((id) => (
          <li key={id} className="flex items-center gap-2 text-sm text-foreground">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: CATEGORIES[id].couleur }}
            />
            {CATEGORIES[id].label} : {formatNumber(stats.parCategorie[id].count)} (
            {formatKm(stats.parCategorie[id].lengthM)})
          </li>
        ))}
      </ul>
    </section>
  );
}
