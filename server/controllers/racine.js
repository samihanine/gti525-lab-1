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
    methode: "POST",
    chemin: "/auth/inscription",
    description: "Crée un compte et renvoie un jeton.",
    corps: { courriel: "courriel unique", motDePasse: "8 caractères minimum", nom: "facultatif" },
    reponse: "{ jeton, expireDansSecondes, utilisateur }",
  },
  {
    methode: "POST",
    chemin: "/auth/connexion",
    description: "Vérifie les identifiants et émet un jeton (401 sinon).",
    corps: { courriel: "courriel du compte", motDePasse: "mot de passe" },
    reponse: "{ jeton, expireDansSecondes, utilisateur }",
  },
  {
    methode: "GET",
    chemin: "/auth/moi",
    description: "Identité portée par le jeton fourni.",
    protege: true,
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
      tri: "id, nom, statut, annee ou arrondissement (défaut : nom)",
      ordre: "asc ou desc (défaut : asc)",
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
    description: "Passages d'un compteur agrégés sur une période.",
    parametres: {
      debut: "date de début, format YYYY-MM-DD (obligatoire)",
      fin: "date de fin, format YYYY-MM-DD (obligatoire)",
      intervalle: "jour, semaine ou mois (défaut : jour)",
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
    reponse: "{ donnees, total, page, limite, types, typesAcceptes }",
  },
  {
    methode: "GET",
    chemin: "/pointsdinteret/:id",
    description: "Un point d'intérêt par son identifiant.",
  },
  {
    methode: "POST",
    chemin: "/pointsdinteret",
    description:
      "Crée un point d'intérêt. Champs selon le type : fontaine (etat), " +
      "stationnement (places), atelier (horaire), autre.",
    protege: true,
  },
  {
    methode: "PUT",
    chemin: "/pointsdinteret/:id",
    description: "Remplace un point d'intérêt existant.",
    protege: true,
  },
  {
    methode: "DELETE",
    chemin: "/pointsdinteret/:id",
    description: "Supprime un point d'intérêt.",
    protege: true,
  },
  {
    methode: "GET",
    chemin: "/pistes",
    description: "Réseau cyclable au format GeoJSON (FeatureCollection).",
    parametres: {
      arrondissement: "ne garde que les pistes traversant cet arrondissement",
      categorie: "rev, partagee, protegee ou sentier (annexe 1)",
      populaireDebut:
        "active les « pistes populaires » : début de la période, YYYY-MM-DD",
      populaireFin: "fin de la période des « pistes populaires », YYYY-MM-DD",
    },
    reponse:
      "FeatureCollection ; avec populaireDebut/populaireFin, ajoute " +
      "periode et arrondissementsPopulaires (passages, compteurs, ratio)",
  },
  {
    methode: "POST",
    chemin: "/assistant",
    description:
      "Pose une question en français au Vélobot. Les chiffres cités sont " +
      "extraits de la base par appels d'outils : sans donnée, l'assistant " +
      "refuse de répondre.",
    corps: {
      question: "3 à 1000 caractères",
      historique: "facultatif : jusqu'à 6 messages { role, contenu } pour le suivi",
    },
    reponse: "{ identifiant, reponse, sources, ancree }",
  },
  {
    methode: "POST",
    chemin: "/assistant/signalement",
    description: "Signale une réponse de l'assistant jugée fausse ou inappropriée.",
    corps: { identifiant: "identifiant de la réponse", motif: "facultatif" },
  },
];

export function documentation(req, res) {
  res.json({
    api: "MTL Vélo — GTI525",
    version: "v1",
    base: BASE,
    documentation:
      "Toutes les réponses sont en JSON. Les erreurs suivent le format " +
      '{ "erreur": "…" } avec un statut HTTP approprié. Les points de ' +
      'terminaison marqués « protege » exigent un en-tête ' +
      "Authorization: Bearer <jeton> obtenu par /auth/connexion.",
    pointsDeTerminaison: POINTS_DE_TERMINAISON.map((p) => ({
      ...p,
      url: `${BASE}${p.chemin === "/" ? "" : p.chemin}`,
    })),
  });
}
