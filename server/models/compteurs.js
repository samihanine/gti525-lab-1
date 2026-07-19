import db from "./db.js";
import { clauseWhere, motifLike } from "./sql.js";

/**
 * Modèle des compteurs. Depuis la phase 3 (T1.2), la source n'est plus
 * `compteurs.csv` chargé en mémoire au démarrage mais la table `compteurs` de
 * la base : filtrage, tri et pagination sont délégués à SQL — aucune collection
 * complète n'est chargée pour être filtrée en JavaScript.
 */
const COLONNES = "id, nom, statut, annee_implante, arrondissement, latitude, longitude";

const stmtTrouver = db.prepare(`SELECT ${COLONNES} FROM compteurs WHERE id = ?`);

/**
 * Liste paginée et filtrée (T2.1). Renvoie { donnees, total } : `total` est le
 * nombre de compteurs correspondant aux filtres, avant pagination, et sert à
 * calculer le nombre de pages côté frontale.
 *
 * Les fragments de la clause WHERE sont constants ; seules les valeurs sont
 * liées. La requête est préparée à chaque appel parce que sa forme dépend des
 * filtres actifs — le coût est négligeable devant l'accès disque.
 */
export function lister({ nom, arrondissement, implantation, page, limite }) {
  const conditions = [];
  const filtres = {};

  if (nom) {
    conditions.push("nom LIKE :nom ESCAPE '\\'");
    filtres.nom = motifLike(nom);
  }
  if (arrondissement) {
    conditions.push("arrondissement = :arrondissement");
    filtres.arrondissement = arrondissement;
  }
  if (implantation !== undefined) {
    conditions.push("annee_implante >= :implantation");
    filtres.implantation = implantation;
  }

  const where = clauseWhere(conditions);

  const { total } = db
    .prepare(`SELECT COUNT(*) AS total FROM compteurs ${where}`)
    .get(filtres);

  const donnees = db
    .prepare(
      `SELECT ${COLONNES} FROM compteurs ${where}
        ORDER BY nom
        LIMIT :limite OFFSET :decalage`,
    )
    .all({ ...filtres, limite, decalage: (page - 1) * limite });

  return { donnees, total };
}

/** Un compteur par son identifiant, sans ses passages (T2.2). */
export function trouver(id) {
  return stmtTrouver.get(Number(id));
}
