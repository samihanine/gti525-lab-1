import { z } from "zod";
import * as compteurs from "../models/compteurs.js";
import * as passages from "../models/passages.js";
import {
  champsPagination,
  reponsePaginee,
  validerRequete,
} from "./pagination.js";
import { bornesOrdonnees, champDate } from "./dates.js";

/**
 * Contrôleurs des compteurs. Format d'erreur imposé par l'énoncé :
 * statut HTTP approprié + objet { erreur: "…" }, jamais de stack trace.
 */

// Contrat de GET /compteurs (T2.1) : pagination + trois filtres, tous délégués
// à la base. `implantation` est une année MINIMALE d'implantation.
const listeQuerySchema = z.object({
  ...champsPagination,
  nom: z.string().trim().min(1).optional(),
  arrondissement: z.string().trim().min(1).optional(),
  implantation: z.coerce
    .number({ error: "implantation doit être une année." })
    .int("implantation doit être une année entière.")
    .min(1900, "implantation doit être une année plausible.")
    .max(2100, "implantation doit être une année plausible.")
    .optional(),
  // Tri délégué à SQL (T5.3) : trier côté frontale ne trierait que la page
  // courante. Seules les clés connues du modèle sont acceptées.
  tri: z
    .enum(compteurs.TRIS_ACCEPTES, {
      error: `tri doit valoir : ${compteurs.TRIS_ACCEPTES.join(", ")}.`,
    })
    .default("nom"),
  ordre: z.enum(["asc", "desc"], { error: "ordre doit valoir asc ou desc." }).default("asc"),
});

export function listerCompteurs(req, res) {
  const parametres = validerRequete(listeQuerySchema, req, res);
  if (!parametres) return;
  res.json(reponsePaginee(compteurs.lister(parametres), parametres));
}

/** GET /compteurs/:id — informations d'un compteur, sans ses passages (T2.2). */
export function trouverCompteur(req, res) {
  const { id } = req.params;
  if (!/^\d+$/.test(id)) {
    return res
      .status(400)
      .json({ erreur: "L'identifiant de compteur doit être numérique." });
  }
  const compteur = compteurs.trouver(id);
  if (!compteur) {
    return res.status(404).json({ erreur: `Compteur ${id} introuvable.` });
  }
  res.json(compteur);
}

// Contrat de GET /compteurs/:id/passages (T2.3) : deux dates obligatoires au
// format YYYY-MM-DD de l'énoncé, calendairement valides, avec debut ≤ fin, et
// un intervalle d'agrégation optionnel (jour par défaut).
export const INTERVALLES = ["jour", "semaine", "mois"];

const passagesQuerySchema = z
  .object({
    debut: champDate("debut"),
    fin: champDate("fin"),
    intervalle: z
      .enum(INTERVALLES, { error: `intervalle doit valoir : ${INTERVALLES.join(", ")}.` })
      .default("jour"),
  })
  .refine((q) => bornesOrdonnees(q.debut, q.fin), {
    error: "debut doit être antérieur ou égal à fin.",
  });

export function passagesDuCompteur(req, res) {
  // 1. L'identifiant est-il plausible, et le compteur existe-t-il ?
  const { id } = req.params;
  if (!/^\d+$/.test(id)) {
    return res
      .status(400)
      .json({ erreur: "L'identifiant de compteur doit être numérique." });
  }
  if (!compteurs.trouver(id)) {
    return res.status(404).json({ erreur: `Compteur ${id} introuvable.` });
  }

  // 2. La query string respecte-t-elle le contrat ?
  const parametres = validerRequete(passagesQuerySchema, req, res);
  if (!parametres) return;

  // 3. Agrégation déléguée à la base (requête paramétrée).
  const { debut, fin, intervalle } = parametres;
  res.json(passages.passagesParIntervalle(id, debut, fin, intervalle));
}
