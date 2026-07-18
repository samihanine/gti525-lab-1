import db from "./db.js";

/**
 * Modèle des points d'intérêt (T1.2) : table `points_interet`, alimentée par
 * `poi.csv` à l'import et modifiable par l'API à partir de la phase 3. Les
 * colonnes sont normalisées (les clés brutes du jeu de données ouvert —
 * « Nom_parc_lieu », « Proximité_jeux_repère »… — ne conviennent plus dès lors
 * que la ressource devient inscriptible et filtrable en SQL).
 */
const COLONNES = `
  id, type, nom, arrondissement, intersection,
  etat, places, horaire, remarque, latitude, longitude
`;

const stmtLister = db.prepare(`SELECT ${COLONNES} FROM points_interet ORDER BY nom`);
const stmtTrouver = db.prepare(`SELECT ${COLONNES} FROM points_interet WHERE id = ?`);

export function lister() {
  return stmtLister.all();
}

export function trouver(id) {
  return stmtTrouver.get(Number(id));
}
