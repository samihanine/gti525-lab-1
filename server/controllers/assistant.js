import { randomUUID } from "node:crypto";
import { z } from "zod";
import { journaliser } from "../services/journal.js";
import {
  ErreurAssistant,
  LONGUEUR_MAX_QUESTION,
  repondre,
} from "../services/velobot.js";

/**
 * Contrat de POST /assistant (T6.2). L'historique est optionnel : il permet les
 * questions de suivi (« et en juillet ? ») sans que le serveur conserve d'état,
 * donc sans stocker les conversations des visiteurs.
 */
const questionSchema = z.object({
  question: z
    .string({ error: "La question est requise." })
    .trim()
    .min(3, "La question est trop courte.")
    .max(LONGUEUR_MAX_QUESTION, `La question ne doit pas dépasser ${LONGUEUR_MAX_QUESTION} caractères.`),
  historique: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        contenu: z.string().trim().min(1).max(LONGUEUR_MAX_QUESTION),
      }),
    )
    .max(6, "L'historique transmis est trop long.")
    .optional(),
});

const signalementSchema = z.object({
  identifiant: z.string().uuid("L'identifiant de la réponse est invalide."),
  motif: z.string().trim().min(1).max(500).optional(),
});

function valider(schema, req, res) {
  const resultat = schema.safeParse(req.body ?? {});
  if (resultat.success) return resultat.data;
  res.status(400).json({ erreur: resultat.error.issues.map((i) => i.message).join(" ") });
  return null;
}

/**
 * Interroge le Vélobot. La question elle-même n'est jamais journalisée (T4.5) :
 * seules sa longueur, la durée de traitement, les outils consultés et l'ancrage
 * de la réponse le sont, ce qui suffit à surveiller le service.
 */
export async function poserQuestion(req, res, next) {
  const donnees = valider(questionSchema, req, res);
  if (!donnees) return;

  const depart = Date.now();
  try {
    const resultat = await repondre(donnees);
    const identifiant = randomUUID();
    journaliser("assistant_reponse", {
      identifiant,
      longueurQuestion: donnees.question.length,
      dureeMs: Date.now() - depart,
      sources: resultat.sources,
      ancree: resultat.ancree,
      tours: resultat.tours,
    });
    res.json({
      identifiant,
      reponse: resultat.reponse,
      sources: resultat.sources,
      ancree: resultat.ancree,
    });
  } catch (erreur) {
    journaliser("assistant_echec", {
      longueurQuestion: donnees.question.length,
      dureeMs: Date.now() - depart,
      statut: erreur.statut ?? 500,
    });
    if (erreur instanceof ErreurAssistant) {
      return res.status(erreur.statut).json({ erreur: erreur.message });
    }
    if (erreur.name === "TimeoutError") {
      return res.status(504).json({ erreur: "L'assistant n'a pas répondu à temps." });
    }
    next(erreur);
  }
}

/**
 * Signalement d'une réponse jugée fausse ou inappropriée (T6.6). Le motif est
 * conservé dans le journal d'exploitation, rattaché à l'identifiant de la
 * réponse : de quoi retrouver les outils consultés sans conserver la question.
 */
export function signalerReponse(req, res) {
  const donnees = valider(signalementSchema, req, res);
  if (!donnees) return;
  journaliser("assistant_signalement", {
    identifiant: donnees.identifiant,
    motif: donnees.motif ?? null,
  });
  res.status(202).json({ message: "Signalement enregistré. Merci." });
}
