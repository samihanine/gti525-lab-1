import { z } from "zod";
import * as compteurs from "../models/compteurs.js";
import * as passages from "../models/passages.js";
import {
  champsPagination,
  reponsePaginee,
  validerRequete,
} from "./pagination.js";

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

/** "20240615" → "2024-06-15", après vérification que la date existe vraiment. */
function versIso(aaaammjj) {
  const iso = `${aaaammjj.slice(0, 4)}-${aaaammjj.slice(4, 6)}-${aaaammjj.slice(6, 8)}`;
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso ? null : iso;
}

// Contrat de la query string (validation par schéma, cours 8) : deux dates
// obligatoires au format YYYYMMDD de l'énoncé, calendairement valides,
// avec debut ≤ fin.
const passagesQuerySchema = z
  .object({
    debut: z
      .string({ error: "Le paramètre debut est requis." })
      .regex(/^\d{8}$/, "debut doit être au format YYYYMMDD.")
      .transform(versIso)
      .refine((v) => v !== null, "debut n'est pas une date valide."),
    fin: z
      .string({ error: "Le paramètre fin est requis." })
      .regex(/^\d{8}$/, "fin doit être au format YYYYMMDD.")
      .transform(versIso)
      .refine((v) => v !== null, "fin n'est pas une date valide."),
  })
  .refine((q) => q.debut === null || q.fin === null || q.debut <= q.fin, {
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
  const resultat = passagesQuerySchema.safeParse(req.query);
  if (!resultat.success) {
    return res
      .status(400)
      .json({ erreur: resultat.error.issues.map((i) => i.message).join(" ") });
  }

  // 3. Agrégation par jour déléguée à la base (requête paramétrée).
  const { debut, fin } = resultat.data;
  res.json(passages.passagesParJour(id, debut, fin));
}
