import db from "./db.js";

/**
 * Modèle des pistes cyclables (T1.2, T3.1) : la table `pistes` conserve la
 * géométrie et les propriétés d'origine du GeoJSON, plus les colonnes
 * dénormalisées sur lesquelles portent les filtres (`categorie`, `saisons4`) et
 * la table de liaison `piste_arrondissement` calculée à l'import.
 *
 * La route reconstruit une `FeatureCollection` : le contrat de la phase 2 est
 * préservé, mais la sélection est désormais faite par la base.
 */
const stmtLister = db.prepare(
  "SELECT geometrie, proprietes FROM pistes ORDER BY id",
);

/** Une ligne de `pistes` redevient une Feature GeoJSON fidèle à la source. */
function versFeature(ligne) {
  return {
    type: "Feature",
    geometry: JSON.parse(ligne.geometrie),
    properties: JSON.parse(ligne.proprietes),
  };
}

export function lister() {
  return { type: "FeatureCollection", features: stmtLister.all().map(versFeature) };
}
