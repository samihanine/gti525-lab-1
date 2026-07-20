import { z } from "zod";

/**
 * Contrat de pagination commun aux collections de l'API (T2.1, T2.4).
 * Les paramètres portent les noms de l'énoncé (`page`, `limite`) et la réponse
 * l'enveloppe { donnees, total, page, limite }.
 */
// Le plafond n'est pas une taille de page « raisonnable » mais un garde-fou
// contre les requêtes non bornées : les cartes (compteurs, points d'intérêt)
// ont besoin de la collection filtrée complète en un appel.
export const LIMITE_DEFAUT = 20;
export const LIMITE_MAX = 1000;

export const champsPagination = {
  page: z.coerce
    .number({ error: "page doit être un entier positif." })
    .int("page doit être un entier.")
    .min(1, "page doit valoir au moins 1.")
    .default(1),
  limite: z.coerce
    .number({ error: "limite doit être un entier positif." })
    .int("limite doit être un entier.")
    .min(1, "limite doit valoir au moins 1.")
    .max(LIMITE_MAX, `limite ne peut pas dépasser ${LIMITE_MAX}.`)
    .default(LIMITE_DEFAUT),
};

/** Enveloppe de réponse paginée imposée par l'énoncé. */
export function reponsePaginee({ donnees, total }, { page, limite }) {
  return { donnees, total, page, limite };
}

/**
 * Valide une query string et répond 400 { erreur } si elle est invalide.
 * Renvoie les paramètres nettoyés, ou `null` si la réponse a déjà été envoyée.
 */
export function validerRequete(schema, req, res) {
  const resultat = schema.safeParse(req.query);
  if (resultat.success) return resultat.data;
  res.status(400).json({ erreur: resultat.error.issues.map((i) => i.message).join(" ") });
  return null;
}
