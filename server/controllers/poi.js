import { z } from "zod";
import * as poi from "../models/poi.js";
import { journaliser } from "../services/journal.js";
import { champsPagination, reponsePaginee, validerRequete } from "./pagination.js";

/** Contrat de GET /pointsdinteret (T2.4) : pagination + trois filtres SQL. */
const listeQuerySchema = z.object({
  ...champsPagination,
  nom: z.string().trim().min(1).optional(),
  type: z.string().trim().min(1).optional(),
  arrondissement: z.string().trim().min(1).optional(),
});

/**
 * Types acceptés par l'API et champ propre à chacun (T5.2 : le formulaire de la
 * frontale s'adapte au type choisi). La liste est renvoyée avec la collection :
 * la frontale n'a pas à dupliquer cette connaissance.
 */
export const TYPES = ["fontaine", "stationnement", "atelier", "autre"];

const ETATS_FONTAINE = ["Fonctionnelle", "Hors service"];

// Bornes de l'île de Montréal et de ses environs : une coordonnée hors de cette
// fenêtre est une erreur de saisie (ou une inversion latitude/longitude), pas un
// point d'intérêt à afficher sur la carte.
const champsCommuns = {
  nom: z.string({ error: "Le nom est requis." }).trim().min(2, "Le nom est trop court.").max(160),
  arrondissement: z.string().trim().min(1).max(120).optional(),
  intersection: z.string().trim().min(1).max(200).optional(),
  remarque: z.string().trim().min(1).max(500).optional(),
  latitude: z.coerce
    .number({ error: "La latitude est requise." })
    .min(45.3, "La latitude doit se situer dans la région de Montréal.")
    .max(45.8, "La latitude doit se situer dans la région de Montréal."),
  longitude: z.coerce
    .number({ error: "La longitude est requise." })
    .min(-74.1, "La longitude doit se situer dans la région de Montréal.")
    .max(-73.3, "La longitude doit se situer dans la région de Montréal."),
};

// Un champ obligatoire par type, garanti par une union discriminée : impossible
// d'enregistrer une fontaine sans état ou un stationnement sans places.
const pointSchema = z.discriminatedUnion(
  "type",
  [
    z.object({
      ...champsCommuns,
      type: z.literal("fontaine"),
      etat: z.enum(ETATS_FONTAINE, {
        error: `L'état d'une fontaine doit valoir : ${ETATS_FONTAINE.join(" ou ")}.`,
      }),
    }),
    z.object({
      ...champsCommuns,
      type: z.literal("stationnement"),
      places: z.coerce
        .number({ error: "Le nombre de places est requis." })
        .int("Le nombre de places doit être un entier.")
        .min(1, "Un stationnement compte au moins une place.")
        .max(10000),
    }),
    z.object({
      ...champsCommuns,
      type: z.literal("atelier"),
      horaire: z.string({ error: "L'horaire est requis." }).trim().min(2).max(200),
    }),
    z.object({ ...champsCommuns, type: z.literal("autre") }),
  ],
  { error: `Le type doit valoir : ${TYPES.join(", ")}.` },
);

function validerCorps(req, res) {
  const resultat = pointSchema.safeParse(req.body ?? {});
  if (resultat.success) return resultat.data;
  res.status(400).json({ erreur: resultat.error.issues.map((i) => i.message).join(" ") });
  return null;
}

/** Identifiant de ressource : numérique, sinon 400 (et non 404). */
function identifiant(req, res) {
  if (/^\d+$/.test(req.params.id)) return req.params.id;
  res.status(400).json({ erreur: "L'identifiant doit être numérique." });
  return null;
}

function introuvable(res, id) {
  res.status(404).json({ erreur: `Point d'intérêt ${id} introuvable.` });
}

export function listerPointsDinteret(req, res) {
  const parametres = validerRequete(listeQuerySchema, req, res);
  if (!parametres) return;
  res.json({
    ...reponsePaginee(poi.lister(parametres), parametres),
    types: poi.typesDisponibles(),
    typesAcceptes: TYPES,
  });
}

export function trouverPointDinteret(req, res) {
  const id = identifiant(req, res);
  if (!id) return;
  const point = poi.trouver(id);
  if (!point) return introuvable(res, id);
  res.json(point);
}

// --- Écriture : réservée aux requêtes porteuses d'un jeton valide (T2.5) ------

/**
 * Piste d'audit des écritures : quelle ressource, par quel compte. L'identifiant
 * du compte est une référence technique, pas une donnée personnelle — ni
 * courriel ni contenu du formulaire n'est journalisé.
 */
function journalDecriture(evenement, req, pointId) {
  journaliser(evenement, { pointId, utilisateurId: req.utilisateur?.id });
}

export function creerPointDinteret(req, res) {
  const donnees = validerCorps(req, res);
  if (!donnees) return;
  const point = poi.creer(donnees);
  journalDecriture("poi_creation", req, point.id);
  res.status(201).location(`/gti525/v1/pointsdinteret/${point.id}`).json(point);
}

export function modifierPointDinteret(req, res) {
  const id = identifiant(req, res);
  if (!id) return;
  const donnees = validerCorps(req, res);
  if (!donnees) return;
  const point = poi.modifier(id, donnees);
  if (!point) return introuvable(res, id);
  journalDecriture("poi_modification", req, point.id);
  res.json(point);
}

export function supprimerPointDinteret(req, res) {
  const id = identifiant(req, res);
  if (!id) return;
  if (!poi.supprimer(id)) return introuvable(res, id);
  journalDecriture("poi_suppression", req, Number(id));
  res.status(204).end();
}
