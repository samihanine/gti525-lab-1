import db from "./db.js";

/**
 * Modèle des passages : agrégation PAR JOUR déléguée à SQLite (l'énoncé
 * demande le « filtrage côté base », et SUM/GROUP BY sur l'index
 * (id_compteur, date_heure) est bien plus efficace qu'un reduce en JS sur
 * 2 M de lignes). Requête préparée une seule fois, exclusivement à
 * paramètres liés « ? » — jamais de concaténation (T4.4).
 */
// Les bornes sont comparées en texte (format ISO du CSV) : la borne haute est
// complétée à 23:59:59 pour couvrir toute la journée, et l'index
// (id_compteur, date_heure) reste utilisable — date(date_heure) dans le WHERE
// l'aurait neutralisé.
const stmt = db.prepare(`
  SELECT date(date_heure) AS date,
         SUM(nb_passages)  AS nb_passages
    FROM comptage_velo
   WHERE id_compteur = ?
     AND date_heure >= ?
     AND date_heure <= ?
   GROUP BY date(date_heure)
   ORDER BY date
`);

/**
 * Passages quotidiens d'un compteur sur [debut, fin] (dates ISO YYYY-MM-DD,
 * bornes incluses). Renvoie [{ date, nb_passages }].
 */
export function passagesParJour(idCompteur, debutIso, finIso) {
  return stmt.all(Number(idCompteur), `${debutIso} 00:00:00`, `${finIso} 23:59:59`);
}
