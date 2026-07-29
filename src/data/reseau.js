import { useApi } from "../hooks/useApi.js";
import { chaineRequete } from "../lib/api.js";
import { categoriser } from "../lib/categories.js";

/**
 * Réseau cyclable : GET /gti525/v1/pistes. Source unique — la carte trace ses
 * segments et les statistiques sont calculées sur les mêmes features.
 *
 * L'arrondissement est filtré par la base, via la table de liaison construite à
 * l'import (une piste à cheval sur deux arrondissements ressort pour les deux).
 * Les catégories et l'accessibilité 4 saisons restent filtrées côté frontale :
 * ce sont des cases à cocher multiples, et la propriété `SAISONS4` vient du
 * GeoJSON d'origine.
 */
function parseReseau(reponse) {
  return {
    features: reponse.features
      .map((f) => ({ ...f, categorie: categoriser(f.properties) }))
      .filter((f) => f.categorie),
    // Présents seulement quand la période des « pistes populaires » est demandée.
    periode: reponse.periode ?? null,
    arrondissementsPopulaires: reponse.arrondissementsPopulaires ?? null,
  };
}

export function useReseauGeo({ arrondissement, populaireDebut, populaireFin } = {}) {
  const requete = chaineRequete({ arrondissement, populaireDebut, populaireFin });
  return useApi(`pistes${requete ? `?${requete}` : ""}`, parseReseau);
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
