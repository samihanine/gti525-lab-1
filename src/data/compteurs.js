import { useApi } from "../hooks/useApi.js";
import { chaineRequete } from "../lib/api.js";

/**
 * Compteurs de passages cyclistes : GET /gti525/v1/compteurs. Depuis la phase 3,
 * recherche, tri et pagination sont délégués à la dorsale (T5.3) : la frontale
 * n'affiche que la page reçue et le total renvoyé.
 */
export const COMPTEURS_PAR_PAGE = 20;

/** Limite de la carte : la collection complète tient dans une seule réponse. */
const LIMITE_CARTE = 1000;

function mapCompteur(c) {
  return {
    id: String(c.id),
    nom: c.nom,
    statut: c.statut,
    annee: c.annee_implante,
    arrondissement: c.arrondissement || "—",
    lat: c.latitude,
    lng: c.longitude,
  };
}

function mapPage(reponse) {
  return {
    lignes: reponse.donnees.map(mapCompteur),
    total: reponse.total,
    pages: Math.max(1, Math.ceil(reponse.total / reponse.limite)),
  };
}

/** Une page de compteurs, filtrée et triée par la base. */
export function useCompteurs({ page, nom, arrondissement, tri, ordre }) {
  const requete = chaineRequete({
    page,
    limite: COMPTEURS_PAR_PAGE,
    nom,
    arrondissement,
    tri,
    ordre,
  });
  return useApi(`compteurs?${requete}`, mapPage);
}

/**
 * Nombre total de compteurs, pour les chiffres clés de l'accueil. La pagination
 * de la dorsale renvoyant `total`, une page d'un seul élément suffit : inutile
 * de télécharger la collection pour en compter les lignes.
 */
export function useNombreDeCompteurs() {
  return useApi("compteurs?limite=1", (reponse) => reponse.total);
}

/**
 * Tous les compteurs correspondant aux filtres, pour la carte : une carte ne
 * peut pas se dessiner par tranches de 20 marqueurs. La requête n'est émise que
 * lorsque la modale est ouverte (`actif`), pas au chargement de la page.
 */
export function useCompteursPourCarte({ actif, nom, arrondissement }) {
  const requete = chaineRequete({ limite: LIMITE_CARTE, nom, arrondissement });
  return useApi(actif ? `compteurs?${requete}` : null, (reponse) =>
    reponse.donnees.map(mapCompteur),
  );
}
