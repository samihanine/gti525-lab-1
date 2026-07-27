import { appelerApi } from "../lib/api.js";

/**
 * Vélobot : POST /gti525/v1/assistant. La clé d'API du modèle vit uniquement
 * dans la dorsale — la frontale ne connaît que cette route.
 */
export const LONGUEUR_MAX_QUESTION = 1000;

/** Nombre de messages renvoyés au serveur pour permettre les questions de suivi. */
const MESSAGES_DE_CONTEXTE = 6;

export function poserQuestion(question, historique = []) {
  return appelerApi("assistant", {
    methode: "POST",
    corps: {
      question,
      historique: historique.slice(-MESSAGES_DE_CONTEXTE),
    },
  });
}

export function signalerReponse(identifiant, motif) {
  return appelerApi("assistant/signalement", {
    methode: "POST",
    corps: { identifiant, motif: motif || undefined },
  });
}

/**
 * Libellés des outils consultés par l'assistant. Ils sont affichés sous la
 * réponse : l'utilisateur voit d'où viennent les chiffres, et peut aller les
 * vérifier dans les autres pages du site.
 */
const LIBELLES_SOURCES = {
  statistiques_passages: "Passages des compteurs",
  comparer_periodes: "Comparaison de deux périodes",
  compteurs_les_plus_achalandes: "Classement des compteurs",
  arrondissements_les_plus_frequentes: "Arrondissements les plus fréquentés",
  reseau_de_l_arrondissement: "Réseau cyclable par arrondissement",
  points_interet_proches: "Points d'intérêt",
};

export function libelleSource(nom) {
  return LIBELLES_SOURCES[nom] ?? nom;
}
