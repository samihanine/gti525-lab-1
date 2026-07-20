import { z } from "zod";
import * as pistes from "../models/pistes.js";
import { validerRequete } from "./pagination.js";

/**
 * Contrat de GET /pistes (T3.1). Les catégories sont celles de l'annexe 1 :
 * une valeur hors liste est une erreur de requête (400), pas un résultat vide —
 * sinon une faute de frappe passerait pour « aucune piste ».
 */
const CATEGORIES = ["rev", "partagee", "protegee", "sentier"];

const listeQuerySchema = z.object({
  arrondissement: z.string().trim().min(1).optional(),
  categorie: z
    .enum(CATEGORIES, { error: `categorie doit valoir : ${CATEGORIES.join(", ")}.` })
    .optional(),
});

export function listerPistes(req, res) {
  const parametres = validerRequete(listeQuerySchema, req, res);
  if (!parametres) return;
  res.json(pistes.lister(parametres));
}
