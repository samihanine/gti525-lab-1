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
 * Pistes filtrées par catégorie et/ou par arrondissement traversé (T3.1).
 * Le filtre d'arrondissement passe par un `EXISTS` sur la table de liaison :
 * une piste à cheval sur deux arrondissements ressort pour les deux, et
 * n'apparaît jamais en double.
 */
export function lister({ arrondissement, categorie } = {}) {
  const conditions = [];
  const filtres = {};

  if (categorie) {
    conditions.push("categorie = :categorie");
    filtres.categorie = categorie;
  }
  if (arrondissement) {
    conditions.push(`EXISTS (
      SELECT 1 FROM piste_arrondissement a
       WHERE a.piste_id = pistes.id AND a.arrondissement = :arrondissement
    )`);
    filtres.arrondissement = arrondissement;
  }

  const lignes = db
    .prepare(
      `SELECT geometrie, proprietes FROM pistes
        ${clauseWhere(conditions)}
        ORDER BY id`,
    )
    .all(filtres);

  return { type: "FeatureCollection", features: lignes.map(versFeature) };
}
