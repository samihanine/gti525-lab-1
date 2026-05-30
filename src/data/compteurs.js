import { parseCsv } from "../lib/csv.js";
import { useDataset } from "../hooks/useDataset.js";

/**
 * Compteurs de passages cyclistes.
 * Le fichier public/data/compteurs.csv est enrichi d'une colonne
 * « Arrondissement » dérivée des coordonnées (jointure spatiale avec
 * territoires.geojson) afin d'alimenter le filtre par arrondissement (T2.3).
 */
function mapCompteurs(text) {
  return parseCsv(text).map((r) => ({
    id: r.ID,
    nom: r.Nom,
    statut: r.Statut,
    annee: Number(r.Annee_implante) || null,
    arrondissement: r.Arrondissement || "—",
    lat: Number(r.Latitude),
    lng: Number(r.Longitude),
  }));
}

export function useCompteurs() {
  return useDataset("data/compteurs.csv", mapCompteurs);
}
