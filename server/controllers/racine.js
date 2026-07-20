/**
 * Auto-documentation de l'API (T1.1) : GET /gti525/v1/ décrit tous les points
 * de terminaison, leur verbe HTTP, leurs paramètres et leur éventuelle
 * protection par jeton. Cette table est la référence tenue à jour à chaque
 * ajout de route — c'est elle que le README et la démonstration citent.
 */
const BASE = "/gti525/v1";

const POINTS_DE_TERMINAISON = [
  {
    methode: "GET",
    chemin: "/",
    description: "Documentation de l'API : liste des points de terminaison.",
  },
  {
    methode: "GET",
    chemin: "/compteurs",
    description: "Liste paginée des compteurs de passages cyclistes.",
    parametres: {
      page: "numéro de page, à partir de 1 (défaut : 1)",
      limite: "nombre d'éléments par page, 1 à 1000 (défaut : 20)",
      nom: "recherche textuelle sur le nom du compteur",
      arrondissement: "nom exact de l'arrondissement",
      implantation: "année minimale d'implantation",
    },
    reponse: "{ donnees, total, page, limite }",
  },
  {
    methode: "GET",
    chemin: "/compteurs/:id",
    description: "Informations d'un compteur, sans ses passages.",
  },
  {
    methode: "GET",
    chemin: "/compteurs/:id/passages",
    description: "Passages d'un compteur agrégés par jour sur une période.",
    parametres: {
      debut: "date de début, format YYYYMMDD (obligatoire)",
      fin: "date de fin, format YYYYMMDD (obligatoire)",
    },
  },
  {
    methode: "GET",
    chemin: "/pointsdinteret",
    description: "Liste paginée des points d'intérêt (fontaines, stationnements…).",
    parametres: {
      page: "numéro de page, à partir de 1 (défaut : 1)",
      limite: "nombre d'éléments par page, 1 à 1000 (défaut : 20)",
      nom: "recherche textuelle sur le nom du lieu",
      type: "type de point d'intérêt (fontaine, stationnement…)",
      arrondissement: "nom exact de l'arrondissement",
    },
    reponse: "{ donnees, total, page, limite, types }",
  },
  {
    methode: "GET",
    chemin: "/pistes",
    description: "Réseau cyclable au format GeoJSON (FeatureCollection).",
    parametres: {
      arrondissement: "ne garde que les pistes traversant cet arrondissement",
      categorie: "rev, partagee, protegee ou sentier (annexe 1)",
    },
  },
];

export function documentation(req, res) {
  res.json({
    api: "MTL Vélo — GTI525",
    version: "v1",
    base: BASE,
    documentation:
      "Toutes les réponses sont en JSON. Les erreurs suivent le format " +
      '{ "erreur": "…" } avec un statut HTTP approprié.',
    pointsDeTerminaison: POINTS_DE_TERMINAISON.map((p) => ({
      ...p,
      url: `${BASE}${p.chemin === "/" ? "" : p.chemin}`,
    })),
  });
}
