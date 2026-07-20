import db from "./db.js";

/**
 * Modèle des passages : toutes les agrégations sont déléguées à SQLite (SUM /
 * GROUP BY sur l'index `(id_compteur, date_heure)` plutôt qu'un `reduce` sur
 * 2 M de lignes en mémoire). Requêtes préparées, exclusivement à paramètres
 * liés — jamais de concaténation.
 *
 * Les bornes sont comparées en texte (format ISO du CSV) : la borne haute est
 * complétée à 23:59:59 pour couvrir toute la journée, et l'index reste
 * utilisable — `date(date_heure)` dans le WHERE l'aurait neutralisé.
 */

// Expression de regroupement par intervalle (T2.3). « weekday 0 » avance
// jusqu'au dimanche suivant ; en reculant de 6 jours on obtient le lundi de la
// semaine, ce qui donne des semaines ISO stables.
const DEBUT_INTERVALLE = {
  jour: "date(date_heure)",
  semaine: "date(date_heure, 'weekday 0', '-6 days')",
  mois: "strftime('%Y-%m-01', date_heure)",
};

const stmtParIntervalle = Object.fromEntries(
  Object.entries(DEBUT_INTERVALLE).map(([intervalle, expression]) => [
    intervalle,
    db.prepare(`
      SELECT ${expression}    AS date,
             SUM(nb_passages) AS nb_passages
        FROM comptage_velo
       WHERE id_compteur = ?
         AND date_heure >= ?
         AND date_heure <= ?
       GROUP BY date
       ORDER BY date
    `),
  ]),
);

/**
 * Passages d'un compteur sur [debut, fin] (dates ISO YYYY-MM-DD, bornes
 * incluses), agrégés par jour, par semaine ou par mois.
 * Renvoie [{ date, nb_passages }] où `date` est le début de l'intervalle.
 */
export function passagesParIntervalle(idCompteur, debutIso, finIso, intervalle = "jour") {
  return stmtParIntervalle[intervalle].all(
    Number(idCompteur),
    `${debutIso} 00:00:00`,
    `${finIso} 23:59:59`,
  );
}

// Ratio « Σ passages / N compteurs » par arrondissement sur une période
// (T3.2). Le rapport à un nombre de compteurs évite de couronner un
// arrondissement simplement parce qu'il en compte davantage.
const stmtRatios = db.prepare(`
  SELECT c.arrondissement                                AS arrondissement,
         SUM(v.nb_passages)                              AS passages,
         COUNT(DISTINCT c.id)                            AS compteurs,
         SUM(v.nb_passages) * 1.0 / COUNT(DISTINCT c.id) AS ratio
    FROM comptage_velo v
    JOIN compteurs c ON c.id = v.id_compteur
   WHERE v.date_heure >= ?
     AND v.date_heure <= ?
     AND c.arrondissement IS NOT NULL
   GROUP BY c.arrondissement
   ORDER BY ratio DESC
   LIMIT ?
`);

/** Arrondissements au plus fort ratio de passages par compteur sur la période. */
export function arrondissementsLesPlusFrequentes(debutIso, finIso, nombre = 3) {
  return stmtRatios.all(`${debutIso} 00:00:00`, `${finIso} 23:59:59`, nombre);
}
