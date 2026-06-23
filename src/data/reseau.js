import { useDataset } from "../hooks/useDataset.js";
import { categoriser } from "../lib/categories.js";

/**
 * Réseau cyclable. Depuis la phase 2, le GeoJSON complet est la source unique :
 * la carte trace ses segments et les statistiques sont calculées sur les mêmes
 * features (la projection compacte reseau_segments.json de la phase 1 est
 * retirée). Les segments sont catégorisés selon l'annexe 1 au chargement.
 */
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
