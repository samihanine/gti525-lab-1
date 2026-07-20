import { z } from "zod";
import * as poi from "../models/poi.js";
import { champsPagination, reponsePaginee, validerRequete } from "./pagination.js";

/** Contrat de GET /pointsdinteret (T2.4) : pagination + trois filtres SQL. */
const listeQuerySchema = z.object({
  ...champsPagination,
  nom: z.string().trim().min(1).optional(),
  type: z.string().trim().min(1).optional(),
  arrondissement: z.string().trim().min(1).optional(),
});

export function listerPointsDinteret(req, res) {
  const parametres = validerRequete(listeQuerySchema, req, res);
  if (!parametres) return;
  res.json({
    ...reponsePaginee(poi.lister(parametres), parametres),
    types: poi.typesDisponibles(),
  });
}
