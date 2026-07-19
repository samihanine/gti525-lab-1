import { useDataset } from "../hooks/useDataset.js";

/**
 * Compteurs de passages cyclistes, servis par l'API dorsale :
 * GET /gti525/v1/compteurs. Depuis la phase 3 la réponse est paginée
 * ({ donnees, total, page, limite }) et la collection complète (78 compteurs)
 * tient dans une page à la limite maximale — c'est ce que demandent la carte et
 * les vues qui ont besoin de tous les points.
 */
function mapCompteurs(text) {
  return JSON.parse(text).donnees.map((c) => ({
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
  return useDataset("gti525/v1/compteurs?limite=100", mapCompteurs);
}
