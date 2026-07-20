import { useDataset } from "../hooks/useDataset.js";

/**
 * Points d'intérêt, servis par l'API dorsale : GET /gti525/v1/pointsdinteret.
 * Depuis la phase 3 la ressource vient de la table `points_interet` (T1.2) et
 * expose des colonnes normalisées ; la frontale n'a plus qu'à compléter les
 * valeurs absentes pour l'affichage.
 */
function mapPoi(text) {
  return JSON.parse(text).donnees.map((p) => ({
    id: String(p.id),
    type: p.type,
    nom: p.nom || "—",
    arrondissement: p.arrondissement || "—",
    intersection: p.intersection || "—",
    etat: p.etat || null,
    places: p.places,
    horaire: p.horaire || null,
    remarque: p.remarque || null,
    lat: p.latitude,
    lng: p.longitude,
  }));
}

export function usePoi() {
  return useDataset("gti525/v1/pointsdinteret?limite=1000", mapPoi);
}
