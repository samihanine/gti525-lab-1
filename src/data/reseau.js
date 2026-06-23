import { useDataset } from "../hooks/useDataset.js";
import { categoriser } from "../lib/categories.js";

/**
 * Réseau cyclable. La projection compacte de la phase 1 (reseau_segments.json)
 * reste utilisée par les statistiques ; la carte (phase 2) consomme le GeoJSON
 * complet, dont les segments sont catégorisés selon l'annexe 1 au chargement.
 */
function parseReseau(text) {
  const { types, rows } = JSON.parse(text);
  return { types, rows };
}

export function useReseau() {
  return useDataset("data/reseau_segments.json", parseReseau);
}

/** GeoJSON complet du réseau, restreint aux segments catégorisables (annexe 1). */
function parseReseauGeo(text) {
  return JSON.parse(text)
    .features.map((f) => ({ ...f, categorie: categoriser(f.properties) }))
    .filter((f) => f.categorie);
}

export function useReseauGeo() {
  return useDataset("data/reseau_cyclable.geojson", parseReseauGeo);
}

/** Agrège des segments GeoJSON : total, longueur cumulée et détail par catégorie. */
export function computeGeoStats(features) {
  let lengthM = 0;
  const parCategorie = {};
  for (const f of features) {
    const longueur = f.properties.LONGUEUR || 0;
    lengthM += longueur;
    const entry = (parCategorie[f.categorie] ??= { count: 0, lengthM: 0 });
    entry.count += 1;
    entry.lengthM += longueur;
  }
  return { count: features.length, lengthM, parCategorie };
}

/** Agrège un sous-ensemble de segments : total, longueur cumulée et détail par type. */
export function computeStats(dataset, rows) {
  const { types } = dataset;
  let lengthM = 0;
  const perType = types.map(() => ({ count: 0, lengthM: 0 }));
  for (const [, t, , , l] of rows) {
    lengthM += l;
    if (perType[t]) {
      perType[t].count += 1;
      perType[t].lengthM += l;
    }
  }
  return {
    count: rows.length,
    lengthM,
    byType: types
      .map((type, i) => ({ type, ...perType[i] }))
      .filter((d) => d.count > 0)
      .sort((a, b) => b.lengthM - a.lengthM),
  };
}
