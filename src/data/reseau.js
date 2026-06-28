import { useDataset } from "../hooks/useDataset.js";
import { categoriser } from "../lib/categories.js";

/**
 * Réseau cyclable, servi par l'API dorsale (phase 2) : GET /gti525/v1/pistes
 * renvoie le GeoJSON complet, source unique — la carte trace ses segments et
 * les statistiques sont calculées sur les mêmes features. Les segments sont
 * catégorisés selon l'annexe 1 au chargement.
 */
function parseReseauGeo(text) {
  return JSON.parse(text)
    .features.map((f) => ({ ...f, categorie: categoriser(f.properties) }))
    .filter((f) => f.categorie);
}

export function useReseauGeo() {
  return useDataset("gti525/v1/pistes", parseReseauGeo);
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
