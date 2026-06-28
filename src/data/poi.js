import { useDataset } from "../hooks/useDataset.js";

/**
 * Points d'intérêt, servis par l'API dorsale (phase 2) :
 * GET /gti525/v1/pointsdinteret (poi.csv converti en JSON, clés du jeu de
 * données ouvertes conservées). Le jeu ne contient que des fontaines à
 * boire : le « type » est fixé à « fontaine », comme en phase 1.
 */
function mapPoi(text) {
  return JSON.parse(text).map((r) => ({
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
  return useDataset("gti525/v1/pointsdinteret", mapPoi);
}
