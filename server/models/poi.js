import db from "./db.js";
import { clauseWhere, motifLike } from "./sql.js";

/**
 * Modèle des points d'intérêt (T1.2, T2.4) : table `points_interet`, alimentée
 * par `poi.csv` à l'import et modifiable par l'API à partir de la phase 3. Les
 * colonnes sont normalisées (les clés brutes du jeu de données ouvert —
 * « Nom_parc_lieu », « Proximité_jeux_repère »… — ne conviennent plus dès lors
 * que la ressource devient inscriptible et filtrable en SQL).
 */
const COLONNES = `
  id, type, nom, arrondissement, intersection,
  etat, places, horaire, remarque, latitude, longitude
`;

const stmtTrouver = db.prepare(`SELECT ${COLONNES} FROM points_interet WHERE id = ?`);

/** Liste paginée et filtrée par type, arrondissement et nom (T2.4). */
export function lister({ nom, type, arrondissement, page, limite }) {
  const conditions = [];
  const filtres = {};

  if (nom) {
    conditions.push("nom LIKE :nom ESCAPE '\\'");
    filtres.nom = motifLike(nom);
  }
  if (type) {
    conditions.push("type = :type");
    filtres.type = type;
  }
  if (arrondissement) {
    conditions.push("arrondissement = :arrondissement");
    filtres.arrondissement = arrondissement;
  }

  const where = clauseWhere(conditions);

  const { total } = db
    .prepare(`SELECT COUNT(*) AS total FROM points_interet ${where}`)
    .get(filtres);

  const donnees = db
    .prepare(
      `SELECT ${COLONNES} FROM points_interet ${where}
        ORDER BY nom, id
        LIMIT :limite OFFSET :decalage`,
    )
    .all({ ...filtres, limite, decalage: (page - 1) * limite });

  return { donnees, total };
}

export function trouver(id) {
  return stmtTrouver.get(Number(id));
}

/** Types distincts présents en base (alimente le menu de filtre de la frontale). */
export function typesDisponibles() {
  return db
    .prepare("SELECT DISTINCT type FROM points_interet ORDER BY type")
    .all()
    .map((r) => r.type);
}
