import { parseCsv } from "../lib/csv.js";
import { useDataset } from "../hooks/useDataset.js";

/**
 * Points d'intérêt. Le jeu fourni en phase 1 ne contient que des fontaines à
 * boire : le « type » est donc fixé à « fontaine » (d'autres types viendront
 * dans les phases suivantes).
 */
function mapPoi(text) {
  return parseCsv(text).map((r) => ({
    id: r.ID,
    type: "fontaine",
    nom: r.Nom_parc_lieu || "—",
    arrondissement: r.Arrondissement || "—",
    intersection: r.Intersection || "—",
    lat: Number(r.Latitude),
    lng: Number(r.Longitude),
  }));
}

export function usePoi() {
  return useDataset("data/poi.csv", mapPoi);
}
