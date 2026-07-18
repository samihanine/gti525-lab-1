import db from "./db.js";

/**
 * Modèle des compteurs. Depuis la phase 3 (T1.2), la source n'est plus
 * `compteurs.csv` chargé en mémoire au démarrage mais la table `compteurs` de
 * la base : c'est SQL qui filtre, trie et pagine. Requêtes préparées une seule
 * fois, exclusivement à paramètres liés « ? ».
 */
const COLONNES = "id, nom, statut, annee_implante, arrondissement, latitude, longitude";

const stmtLister = db.prepare(`SELECT ${COLONNES} FROM compteurs ORDER BY nom`);
const stmtTrouver = db.prepare(`SELECT ${COLONNES} FROM compteurs WHERE id = ?`);

export function lister() {
  return stmtLister.all();
}

export function trouver(id) {
  return stmtTrouver.get(Number(id));
}
