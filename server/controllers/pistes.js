import { z } from "zod";
import * as pistes from "../models/pistes.js";
import * as passages from "../models/passages.js";
import { validerRequete } from "./pagination.js";
import { bornesOrdonnees, champDate } from "./dates.js";

/**
 * Contrat de GET /pistes (T3.1, T3.2). Les catégories sont celles de l'annexe 1 :
 * une valeur hors liste est une erreur de requête (400), pas un résultat vide —
 * sinon une faute de frappe passerait pour « aucune piste ».
 */
const CATEGORIES = ["rev", "partagee", "protegee", "sentier"];

/** Nombre d'arrondissements retenus par la logique « pistes populaires ». */
const NB_ARRONDISSEMENTS_POPULAIRES = 3;

const listeQuerySchema = z
  .object({
    arrondissement: z.string().trim().min(1).optional(),
    categorie: z
      .enum(CATEGORIES, { error: `categorie doit valoir : ${CATEGORIES.join(", ")}.` })
      .optional(),
    populaireDebut: champDate("populaireDebut").optional(),
    populaireFin: champDate("populaireFin").optional(),
  })
  .refine((q) => Boolean(q.populaireDebut) === Boolean(q.populaireFin), {
    error: "populaireDebut et populaireFin doivent être fournis ensemble.",
  })
  .refine((q) => bornesOrdonnees(q.populaireDebut, q.populaireFin), {
    error: "populaireDebut doit être antérieur ou égal à populaireFin.",
  });

export function listerPistes(req, res) {
  const parametres = validerRequete(listeQuerySchema, req, res);
  if (!parametres) return;

  const { arrondissement, categorie, populaireDebut, populaireFin } = parametres;

  // Filtrage ordinaire : zéro ou un arrondissement.
  if (!populaireDebut) {
    return res.json(
      pistes.lister({
        arrondissements: arrondissement ? [arrondissement] : [],
        categorie,
      }),
    );
  }

  // Pistes populaires (T3.2) : les trois arrondissements au plus fort ratio
  // Σ passages / N compteurs sur la période, puis toutes les pistes qui les
  // traversent. Le classement remplace le filtre `arrondissement`.
  const classement = passages.arrondissementsLesPlusFrequentes(
    populaireDebut,
    populaireFin,
    NB_ARRONDISSEMENTS_POPULAIRES,
  );

  const collection = pistes.lister({
    arrondissements: classement.map((a) => a.arrondissement),
    categorie,
  });

  // Le classement voyage avec la réponse : la frontale (et la démonstration)
  // affichent les chiffres qui justifient la sélection, sans les recalculer.
  res.json({
    ...collection,
    periode: { debut: populaireDebut, fin: populaireFin },
    arrondissementsPopulaires: classement.map((a) => ({
      arrondissement: a.arrondissement,
      passages: a.passages,
      compteurs: a.compteurs,
      passagesParCompteur: Math.round(a.ratio),
    })),
  });
}
