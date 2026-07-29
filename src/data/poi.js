import { useApi } from "../hooks/useApi.js";
import { appelerApi, chaineRequete } from "../lib/api.js";

/**
 * Points d'intérêt : GET /gti525/v1/pointsdinteret, et écritures protégées par
 * jeton (T2.5, T5.2). Comme pour les compteurs, filtrage et pagination sont
 * délégués à la dorsale (T5.3).
 */
export const POI_PAR_PAGE = 20;

const LIMITE_CARTE = 1000;

function mapPoi(p) {
  return {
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
  };
}

function mapPage(reponse) {
  return {
    lignes: reponse.donnees.map(mapPoi),
    total: reponse.total,
    pages: Math.max(1, Math.ceil(reponse.total / reponse.limite)),
    // Calculés par la base sur la collection entière : la page courante ne
    // suffirait pas à peupler le menu des types.
    types: reponse.types,
    typesAcceptes: reponse.typesAcceptes,
  };
}

export function usePoi({ page, nom, type, arrondissement }) {
  const requete = chaineRequete({ page, limite: POI_PAR_PAGE, nom, type, arrondissement });
  return useApi(`pointsdinteret?${requete}`, mapPage);
}

/** Tous les points correspondant aux filtres, pour la carte (voir compteurs). */
export function usePoiPourCarte({ actif, nom, type, arrondissement }) {
  const requete = chaineRequete({ limite: LIMITE_CARTE, nom, type, arrondissement });
  return useApi(actif ? `pointsdinteret?${requete}` : null, (reponse) =>
    reponse.donnees.map(mapPoi),
  );
}

// --- Écritures (jeton requis) ------------------------------------------------

export function creerPoi(jeton, valeurs) {
  return appelerApi("pointsdinteret", { methode: "POST", corps: valeurs, jeton });
}

export function modifierPoi(jeton, id, valeurs) {
  return appelerApi(`pointsdinteret/${id}`, { methode: "PUT", corps: valeurs, jeton });
}

export function supprimerPoi(jeton, id) {
  return appelerApi(`pointsdinteret/${id}`, { methode: "DELETE", jeton });
}
