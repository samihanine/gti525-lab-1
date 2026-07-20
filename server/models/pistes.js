import db from "./db.js";
import { clauseWhere } from "./sql.js";

/**
 * Modèle des pistes cyclables (T1.2, T3.1) : la table `pistes` conserve la
 * géométrie et les propriétés d'origine du GeoJSON, plus les colonnes
 * dénormalisées sur lesquelles portent les filtres (`categorie`, `saisons4`) et
 * la table de liaison `piste_arrondissement` calculée à l'import.
 *
 * La route reconstruit une `FeatureCollection` : le contrat de la phase 2 est
 * préservé, mais la sélection est désormais faite par la base.
 */

/** Une ligne de `pistes` redevient une Feature GeoJSON fidèle à la source. */
function versFeature(ligne) {
  return {
    type: "Feature",
    geometry: JSON.parse(ligne.geometrie),
    properties: JSON.parse(ligne.proprietes),
  };
}

/**
 * Pistes filtrées par catégorie et/ou par arrondissements traversés (T3.1,
 * T3.2). Le filtre d'arrondissement passe par un `EXISTS` sur la table de
 * liaison : une piste à cheval sur deux arrondissements ressort pour les deux,
 * et n'apparaît jamais en double (un `JOIN` la dupliquerait).
 *
 * `arrondissements` est une liste : un seul nom pour le filtre ordinaire, les
 * trois arrondissements les plus fréquentés pour les « pistes populaires ». Le
 * nombre de marqueurs `?` dépend de la longueur de la liste, mais chaque valeur
 * reste liée — aucune interpolation de donnée utilisateur.
 */
export function lister({ arrondissements = [], categorie } = {}) {
  const conditions = [];
  const valeurs = [];

  if (categorie) {
    conditions.push("categorie = ?");
    valeurs.push(categorie);
  }
  if (arrondissements.length > 0) {
    const marqueurs = arrondissements.map(() => "?").join(", ");
    conditions.push(`EXISTS (
      SELECT 1 FROM piste_arrondissement a
       WHERE a.piste_id = pistes.id AND a.arrondissement IN (${marqueurs})
    )`);
    valeurs.push(...arrondissements);
  }

  const lignes = db
    .prepare(
      `SELECT geometrie, proprietes FROM pistes
        ${clauseWhere(conditions)}
        ORDER BY id`,
    )
    .all(valeurs);

  return { type: "FeatureCollection", features: lignes.map(versFeature) };
}
