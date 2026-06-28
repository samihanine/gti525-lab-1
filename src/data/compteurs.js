import { useDataset } from "../hooks/useDataset.js";

/**
 * Compteurs de passages cyclistes, servis par l'API dorsale (phase 2) :
 * GET /gti525/v1/compteurs/. La colonne « Arrondissement » enrichie en
 * phase 1 (jointure spatiale hors ligne) reste portée par le CSV côté
 * serveur. En dev, Vite proxifie /gti525 vers le port 8080.
 */
function mapCompteurs(text) {
  return JSON.parse(text).map((c) => ({
    id: String(c.id),
    nom: c.nom,
    statut: c.statut,
    annee: c.annee_implante,
    arrondissement: c.arrondissement || "—",
    lat: c.latitude,
    lng: c.longitude,
  }));
}

export function useCompteurs() {
  return useDataset("gti525/v1/compteurs/", mapCompteurs);
}
