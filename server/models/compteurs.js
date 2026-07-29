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
 * Tris acceptés (T5.3) : le tableau de la frontale est triable colonne par
 * colonne, or trier une page de 20 lignes déjà découpée par SQL ne trie qu'une
 * tranche. Le tri part donc avec la requête.
 *
 * La table associe une clé publique à une expression SQL **constante** : aucune
 * valeur venant du client n'entre dans la chaîne (pénalité P8), seule une clé
 * validée par `z.enum` sert d'index. `COLLATE NOCASE` évite que « boulevard »
 * passe après « Zone » (comparaison par octets par défaut dans SQLite).
 */
const TRIS = {
  id: "id",
  nom: "nom COLLATE NOCASE",
  statut: "statut COLLATE NOCASE",
  annee: "annee_implante",
  arrondissement: "arrondissement COLLATE NOCASE",
};

export const TRIS_ACCEPTES = Object.keys(TRIS);

/**
 * Le nom départage les ex æquo : sans second critère, l'ordre de deux compteurs
 * de même statut n'est pas garanti d'une requête à l'autre, et une même ligne
 * pourrait apparaître sur deux pages successives (ou disparaître).
 */
function clauseOrderBy(tri, ordre) {
  const sens = ordre === "desc" ? "DESC" : "ASC";
  const critere = `${TRIS[tri]} ${sens}`;
  return tri === "nom" ? `ORDER BY ${critere}` : `ORDER BY ${critere}, ${TRIS.nom} ASC`;
}

/**
 * Liste paginée et filtrée (T2.1). Renvoie { donnees, total } : `total` est le
 * nombre de compteurs correspondant aux filtres, avant pagination, et sert à
 * calculer le nombre de pages côté frontale.
 *
 * Les fragments de la clause WHERE sont constants ; seules les valeurs sont
 * liées. La requête est préparée à chaque appel parce que sa forme dépend des
 * filtres actifs — le coût est négligeable devant l'accès disque.
 */
export function lister({
  nom,
  arrondissement,
  implantation,
  page,
  limite,
  tri = "nom",
  ordre = "asc",
}) {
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
        ${clauseOrderBy(tri, ordre)}
        LIMIT :limite OFFSET :decalage`,
    )
    .all({ ...filtres, limite, decalage: (page - 1) * limite });

  return { donnees, total };
}

/** Un compteur par son identifiant, sans ses passages (T2.2). */
export function trouver(id) {
  return stmtTrouver.get(Number(id));
}
