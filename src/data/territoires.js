import { parseCsv } from "../lib/csv.js";
import { useDataset } from "../hooks/useDataset.js";

/** Arrondissements et villes liées, triés par nom (alimente les menus de filtre, T2.3). */
function mapTerritoires(text) {
  return parseCsv(text)
    .map((r) => ({ nom: r.Nom, numero: Number(r.Numero), code: r.Code }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

export function useTerritoires() {
  return useDataset("data/territoires.csv", mapTerritoires);
}
