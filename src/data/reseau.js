import { useDataset } from "../hooks/useDataset.js";

/**
 * Réseau cyclable. Le GeoJSON source (~11 Mo, 9 485 segments) est trop lourd pour
 * le client en phase 1 : on charge une projection compacte
 * (public/data/reseau_segments.json) ne gardant que les champs utiles au calcul
 * des statistiques et aux filtres. Chaque ligne = [arrondissement, indexType,
 * 4saisons(0/1), protégé(0/1), longueur(m)]. La carte consommera le GeoJSON
 * complet en phase 2.
 */
function parseReseau(text) {
  const { types, rows } = JSON.parse(text);
  return { types, rows };
}

export function useReseau() {
  return useDataset("data/reseau_segments.json", parseReseau);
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
