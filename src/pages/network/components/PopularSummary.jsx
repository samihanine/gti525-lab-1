import { formatNumber } from "../../../lib/format.js";

/**
 * Classement qui justifie la sélection des « pistes populaires » (T3.2, T5.4).
 * Les chiffres qui ont servi au calcul sont affichés — passages, nombre de
 * compteurs et rapport entre les deux : la carte ne se contente pas d'annoncer
 * un palmarès, elle montre d'où il vient.
 */
export default function PopularSummary({ periode, classement }) {
  return (
    <section
      aria-label="Arrondissements les plus fréquentés"
      aria-live="polite"
      className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-success-bg p-4"
    >
      <h3 className="text-sm font-semibold text-foreground">
        Arrondissements les plus fréquentés du {periode.debut} au {periode.fin}
      </h3>
      {classement.length === 0 ? (
        <p className="text-sm text-muted">
          Aucun passage n'a été enregistré sur cette période : la carte reste vide.
        </p>
      ) : (
        <>
          <ol className="flex flex-col gap-1">
            {classement.map((a, index) => (
              <li key={a.arrondissement} className="text-sm text-foreground">
                <strong>
                  {index + 1}. {a.arrondissement}
                </strong>{" "}
                — {formatNumber(a.passages)} passages sur {a.compteurs} compteur
                {a.compteurs > 1 ? "s" : ""}, soit {formatNumber(a.passagesParCompteur)} par
                compteur
              </li>
            ))}
          </ol>
          <p className="text-xs text-muted">
            Le classement rapporte les passages au nombre de compteurs : un
            arrondissement n'est pas favorisé parce qu'il en compte davantage. La
            carte n'affiche que les pistes traversant ces arrondissements.
          </p>
        </>
      )}
    </section>
  );
}
